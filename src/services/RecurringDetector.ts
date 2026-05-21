import type { Transaction } from '../types'
import { generateId } from '../utils/generateId'

export interface RecurringGroup {
  id: string
  displayDescription: string
  amount: number
  frequency: 'weekly' | 'fortnightly' | 'monthly' | 'quarterly' | 'unknown'
  occurrences: number
  totalAmount: number
  monthlyEstimate: number
  confidence: 'high' | 'medium'
  dates: string[]
  lastDate: string
  type: 'debit' | 'credit'
}

const HEADER_PATTERNS = /\b(sr\s*no|particulars|cheque|reference\s*no|opening\s*balance|closing\s*balance)\b/i
const P2P_HONORIFICS = /\b(mr|mrs|ms|shri|smt|kumari|dr|prof|er)\b/i
const BANK_CODES = /\b(yesb|sbint|sbin|cnrb|esmf|ratn|utib|bkid|hdfc|icic|axis|pubb|allb|barb|idib|indb|kotb)\b/gi
const MERCHANT_INDICATORS = /\b(bill|pay|payment|recharge|subscription|booking|insurance|premium|policy|emi|sip|mutual|fund|trading|broking|services|ltd|pvt|limited|rent|loan)\b/i

function extractUPIEntity(desc: string): string | null {
  const match = desc.match(/^upi\s+\d{10,}\/([a-z]{3,6})\s*\/(.+)/i)
  if (!match) return null

  let entity = match[2].trim()

  const noteSep = entity.search(/\/(pay|payment|to|for|you)/i)
  if (noteSep > 0) entity = entity.substring(0, noteSep).trim()

  entity = entity.replace(P2P_HONORIFICS, '').trim()
  entity = entity.replace(BANK_CODES, '').trim()
  entity = entity.replace(/[^a-z0-9\s.-]/gi, ' ')
  entity = entity.replace(/\s+/g, ' ').trim()

  return entity || null
}

function extractGenericEntity(desc: string): string | null {
  let d = desc.toLowerCase()

  if (HEADER_PATTERNS.test(d)) return null

  d = d.replace(/\b[a-z]{3,4}[-]\d{6,}\b/g, '')
  d = d.replace(/@[a-z]{2,6}\b/g, '')
  d = d.replace(/[a-z0-9]{20,}/g, '')
  d = d.replace(/\d{10,}/g, '')
  d = d.replace(/\b\d{6}\b/g, '')
  d = d.replace(/[^a-z0-9\s.]/g, ' ')
  d = d.replace(/by\s+|to\s+|via\s+/g, '')
  d = d.replace(BANK_CODES, ' ')
  d = d.replace(/\bupi\b|\bneft\b|\bimps\b|\brtgs\b|\bchq\b|\bnach\b/g, '')
  d = d.replace(/\bpaytm\b|\bphonepe\b|\bgpay\b|\bgooglepay\b|\bamazonpay\b/g, '')
  d = d.replace(/\s+/g, ' ').trim()

  if (!d || d.length < 3) return null
  return d
}

function isLikelyP2P(entity: string): boolean {
  if (P2P_HONORIFICS.test(entity)) return true

  const words = entity.split(/\s+/)

  if (words.length >= 3 && words.length <= 6) {
    const allCaps = words.every(w => /^[A-Z]+$/.test(w.replace(/[^a-zA-Z]/g, '')))
    if (allCaps) return true

    const titleCase = words.every(w => /^[A-Z][a-z]+$/.test(w.replace(/[^a-zA-Z]/g, '')))
    if (titleCase && !MERCHANT_INDICATORS.test(entity)) return true
  }

  return false
}

function getNormalizedKey(desc: string, amount: number): string | null {
  const upiEntity = extractUPIEntity(desc)
  if (upiEntity) {
    if (isLikelyP2P(upiEntity)) return null
    return `${upiEntity}::${Math.round(amount)}`
  }

  const genericEntity = extractGenericEntity(desc)
  if (!genericEntity) return null

  return `${genericEntity}::${Math.round(amount)}`
}

function detectFrequency(dates: string[]): RecurringGroup['frequency'] {
  if (dates.length < 2) return 'unknown'
  const sorted = [...dates].sort((a, b) => a.localeCompare(b))
  let totalGap = 0
  let validGaps = 0

  for (let i = 1; i < sorted.length; i++) {
    const [d1, m1, y1] = sorted[i - 1].split('/').map(Number)
    const [d2, m2, y2] = sorted[i].split('/').map(Number)
    const date1 = new Date(y1, m1 - 1, d1)
    const date2 = new Date(y2, m2 - 1, d2)
    const gap = Math.abs((date2.getTime() - date1.getTime()) / (1000 * 60 * 60 * 24))
    if (gap > 0 && gap < 180) {
      totalGap += gap
      validGaps++
    }
  }

  if (validGaps === 0) return 'unknown'
  const avgGap = totalGap / validGaps

  if (avgGap >= 25 && avgGap <= 35) return 'monthly'
  if (avgGap >= 85 && avgGap <= 100) return 'quarterly'
  if (avgGap >= 12 && avgGap <= 16) return 'fortnightly'
  if (avgGap >= 5 && avgGap <= 9) return 'weekly'
  return 'unknown'
}

function estimateMonthly(amount: number, frequency: RecurringGroup['frequency']): number {
  switch (frequency) {
    case 'weekly': return Math.round(amount * 4.33 * 100) / 100
    case 'fortnightly': return Math.round(amount * 2.17 * 100) / 100
    case 'monthly': return amount
    case 'quarterly': return Math.round((amount / 3) * 100) / 100
    case 'unknown': return amount
  }
}

export function detectRecurringTransactions(
  transactions: Transaction[]
): RecurringGroup[] {
  const groups = new Map<string, { txns: Transaction[]; label: string }>()

  const candidates = transactions.filter(t => t.debit > 0 || t.credit > 0)

  for (const t of candidates) {
    const amount = t.debit > 0 ? t.debit : t.credit
    if (amount <= 0) continue

    const key = getNormalizedKey(t.description, amount)
    if (!key) continue

    if (!groups.has(key)) groups.set(key, { txns: [], label: t.description })
    groups.get(key)!.txns.push(t)
  }

  const results: RecurringGroup[] = []

  for (const [, group] of groups) {
    if (group.txns.length < 2) continue

    const first = group.txns[0]
    const isDebit = first.debit > 0
    const avgAmount = group.txns.reduce((s, t) => s + (isDebit ? t.debit : t.credit), 0) / group.txns.length
    const dates = group.txns.map(t => t.date)
    const frequency = detectFrequency(dates)
    const totalAmount = group.txns.reduce((s, t) => s + (isDebit ? t.debit : t.credit), 0)

    results.push({
      id: generateId(),
      displayDescription: group.label,
      amount: Math.round(avgAmount * 100) / 100,
      frequency,
      occurrences: group.txns.length,
      totalAmount: Math.round(totalAmount * 100) / 100,
      monthlyEstimate: estimateMonthly(avgAmount, frequency),
      confidence: group.txns.length >= 3 ? 'high' : 'medium',
      dates: [...dates].sort((a, b) => a.localeCompare(b)),
      lastDate: [...dates].sort((a, b) => a.localeCompare(b)).pop() || '',
      type: isDebit ? 'debit' : 'credit',
    })
  }

  return results.sort((a, b) => b.monthlyEstimate - a.monthlyEstimate)
}
