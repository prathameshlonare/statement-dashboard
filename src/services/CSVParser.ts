import type { Transaction } from '../types'
import { generateId } from '../utils/generateId'

interface ColumnMap {
  date: number
  description: number
  debit: number
  credit: number
  balance: number
  referenceNo: number
}

function detectColumns(headers: string[]): ColumnMap | null {
  const lower = headers.map(h => h.toLowerCase().trim().replace(/[^a-z0-9]/g, ''))
  const find = (keywords: string[]) =>
    lower.findIndex(h => keywords.some(k => h.includes(k)))

  const dateIdx = find(['date', 'dt', 'transactiondate', 'value'])
  const descIdx = find(['description', 'narration', 'particular', 'detail', 'transaction'])
  const debitIdx = find(['debit', 'withdrawal', 'moneyout', 'amountdr'])
  const creditIdx = find(['credit', 'deposit', 'moneyin', 'amountcr'])
  const balanceIdx = find(['balance', 'runningbalance', 'closingbalance'])
  const refIdx = find(['reference', 'refno', 'transactionid', 'cheque', 'utr'])

  if (dateIdx < 0 || descIdx < 0) return null
  if (debitIdx < 0 && creditIdx < 0) return null

  return {
    date: dateIdx,
    description: descIdx,
    debit: debitIdx >= 0 ? debitIdx : -1,
    credit: creditIdx >= 0 ? creditIdx : -1,
    balance: balanceIdx >= 0 ? balanceIdx : -1,
    referenceNo: refIdx >= 0 ? refIdx : -1,
  }
}

function parseDate(raw: string): string | null {
  const cleaned = raw.trim().replace(/[^\d\/\-]/g, '')
  const parts = cleaned.split(/[\/\-]/)
  if (parts.length !== 3) return null
  let [a, b, c] = parts.map(Number)
  if (c < 100) c += 2000
  if (a > 31) { [a, c] = [c, a] }
  if (b > 12) return null
  if (a > 31) return null
  return `${String(a).padStart(2, '0')}/${String(b).padStart(2, '0')}/${c}`
}

function parseAmount(raw: string): number {
  const cleaned = raw.replace(/[^\d.]/g, '')
  const num = parseFloat(cleaned)
  return isNaN(num) ? 0 : Math.abs(num)
}

function parseCSVLine(line: string): string[] {
  const result: string[] = []
  let current = ''
  let inQuotes = false
  for (let i = 0; i < line.length; i++) {
    const ch = line[i]
    if (ch === '"') {
      inQuotes = !inQuotes
    } else if (ch === ',' && !inQuotes) {
      result.push(current.trim())
      current = ''
    } else {
      current += ch
    }
  }
  result.push(current.trim())
  return result
}

export interface ParseCSVResult {
  transactions: Transaction[]
  error?: string
}

export async function parseCSV(file: File): Promise<ParseCSVResult> {
  try {
    const text = await file.text()
    const lines = text.split(/\r?\n/).filter(l => l.trim())
    if (lines.length < 2) return { transactions: [], error: 'File is empty or has no data rows' }

    const headers = parseCSVLine(lines[0])
    const columns = detectColumns(headers)
    if (!columns) return { transactions: [], error: 'Could not detect required columns. Need at least Date, Description, and Debit or Credit columns.' }

    const transactions: Transaction[] = []
    let srNo = 1

    for (let i = 1; i < lines.length; i++) {
      const fields = parseCSVLine(lines[i])
      if (fields.length < 2) continue

      const date = parseDate(fields[columns.date])
      if (!date) continue

      const description = fields[columns.description]
      if (!description || description.length < 2) continue

      const debit = columns.debit >= 0 ? parseAmount(fields[columns.debit]) : 0
      const credit = columns.credit >= 0 ? parseAmount(fields[columns.credit]) : 0
      const balance = columns.balance >= 0 ? parseAmount(fields[columns.balance]) : 0
      const referenceNo = columns.referenceNo >= 0 ? fields[columns.referenceNo] : ''

      const descUpper = description.toUpperCase()
      let channel = 'OTHER'
      if (descUpper.includes('UPI')) channel = 'UPI'
      else if (descUpper.includes('NEFT')) channel = 'NEFT'
      else if (descUpper.includes('IMPS')) channel = 'IMPS'
      else if (descUpper.includes('RTGS')) channel = 'RTGS'
      else if (descUpper.includes('CHQ') || descUpper.includes('CHEQUE')) channel = 'CHQ'
      else if (descUpper.includes('ATM')) channel = 'ATM'
      else if (descUpper.includes('POS') || descUpper.includes('SWIPE')) channel = 'POS'
      else if (descUpper.includes('ECS') || descUpper.includes('NACH')) channel = 'ECS'

      transactions.push({
        id: generateId(),
        srNo: srNo++,
        date,
        description,
        referenceNo,
        debit,
        credit,
        balance,
        channel,
        category: 'Other',
      })
    }

    if (transactions.length === 0) return { transactions: [], error: 'No valid transactions found' }
    return { transactions }
  } catch (e) {
    return { transactions: [], error: 'Failed to parse CSV: ' + (e instanceof Error ? e.message : 'Unknown error') }
  }
}
