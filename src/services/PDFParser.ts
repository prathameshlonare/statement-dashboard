import * as pdfjsLib from 'pdfjs-dist'
import type { PDFDocumentProxy } from 'pdfjs-dist'
import { createWorker } from 'tesseract.js'

const PDFJS_VERSION = '4.9.155'
pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${PDFJS_VERSION}/build/pdf.worker.min.mjs`

export interface ParsedResult {
  success: boolean
  text?: string
  error?: string
  passwordNeeded?: boolean
  incorrectPassword?: boolean
}

export type PasswordReason = 'need_password' | 'incorrect_password'

export async function openPDF(
  file: File,
  onPassword?: (reason: PasswordReason) => Promise<string | null>
): Promise<PDFDocumentProxy> {
  const arrayBuffer = await file.arrayBuffer()
  const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer })
  let cancelled = false

  return new Promise((resolve, reject) => {
    loadingTask.onPassword = async (updatePassword: (password: string) => void, reason: number) => {
      if (cancelled) return
      const pwdReason: PasswordReason = reason === 1 ? 'need_password' : 'incorrect_password'
      const password = await onPassword?.(pwdReason) ?? null
      if (password === null) {
        cancelled = true
        loadingTask.destroy()
        reject(new Error('Password cancelled'))
        return
      }
      updatePassword(password)
    }

    loadingTask.promise.then(pdf => {
      if (!cancelled) resolve(pdf)
    }).catch(err => {
      if (!cancelled) reject(err)
    })
  })
}

async function extractTextFromPDF(pdf: PDFDocumentProxy): Promise<string> {
  let fullText = ''
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i)
    const content = await page.getTextContent()
    // Group text items by Y position (rounded to nearest 5px) to reconstruct lines
    const lines = new Map<number, { str: string; x: number }[]>()
    for (const item of content.items) {
      if (!('str' in item) || !item.str.trim()) continue
      const y = Math.round(item.transform[5] / 5) * 5
      if (!lines.has(y)) lines.set(y, [])
      lines.get(y)!.push({ str: item.str, x: item.transform[4] })
    }
    const sortedY = [...lines.keys()].sort((a, b) => b - a)
    for (const y of sortedY) {
      const items = lines.get(y)!.sort((a, b) => a.x - b.x)
      fullText += items.map(it => it.str).join(' ') + '\n'
    }
  }
  return fullText
}

async function ocrPDF(pdf: PDFDocumentProxy): Promise<string> {
  const worker = await createWorker('eng')
  let fullText = ''

  try {
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i)
      const viewport = page.getViewport({ scale: 2.0 })

      const canvas = document.createElement('canvas')
      canvas.width = viewport.width
      canvas.height = viewport.height
      const ctx = canvas.getContext('2d')!

      await page.render({ canvasContext: ctx, viewport }).promise
      const { data } = await worker.recognize(canvas)
      fullText += data.text + '\n'
    }
  } finally {
    await worker.terminate()
  }

  return fullText
}

export async function extractText(
  file: File,
  onPassword?: (reason: PasswordReason) => Promise<string | null>
): Promise<ParsedResult> {
  try {
    const pdf = await openPDF(file, onPassword)

    let text = await extractTextFromPDF(pdf)

    if (text.trim().length === 0) {
      text = await ocrPDF(pdf)
    }

    if (text.trim().length === 0) {
      return { success: false, error: 'Could not extract any text from this PDF.' }
    }

    console.log('%c[PDFParser] Raw extracted text:', 'color: #3b82f6; font-weight: bold')
    console.log(text)

    return { success: true, text }
  } catch (e) {
    if (e instanceof Error && e.message === 'Password cancelled') {
      return { success: false, error: 'Password input was cancelled.' }
    }
    return { success: false, error: 'Invalid PDF file. Please try again.' }
  }
}
