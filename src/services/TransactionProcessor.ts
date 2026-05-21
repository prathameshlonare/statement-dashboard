import type { Transaction, CategoryBreakdown } from '../types'
import { extractText, type ParsedResult, type PasswordReason } from './PDFParser'
import { generateId } from '../utils/generateId'

export interface ParseError {
  line: number
  text: string
}

export interface ParseResult {
  transactions: Transaction[]
  errors: ParseError[]
  accountNo: string
  startDate: string
  endDate: string
}

export async function parsePDF(
  file: File,
  onPassword?: (reason: PasswordReason) => Promise<string | null>
): Promise<ParseResult | ParsedResult> {
  const extracted = await extractText(file, onPassword)
  if (!extracted.success) return extracted
  return processRawText(extracted.text!)
}

// ---------------------------------------------------------------------------
// Pattern constants
// ---------------------------------------------------------------------------

const DATE_RE = /(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{2,4})/

const HEADER_KEYWORDS: { label: string; re: RegExp }[] = [
  { label: 'date', re: /date|tran\s?date|value\s?date|posting\s?date|txn\s?date|transaction\s?date/i },
  { label: 'desc', re: /particulars|narration|description|transaction\s?details|remarks|details|narrative|transaction/i },
  { label: 'debit', re: /debit|dr\.?|withdrawal|withdrawals|debits/i },
  { label: 'credit', re: /credit|cr\.?|deposit|deposits|credits/i },
  { label: 'balance', re: /balance/i },
  { label: 'ref', re: /chq|cheque|ref\s?no\.?|reference|cheque\/ref/i },
]

const FOOTER_RE = [
  /\b(?:Opening|Closing)\s+Balance\b/i,
  /\bTotal\s+(?:Transaction|Debit|Credit|Withdrawal|Deposit|Credits|Debits)\b/i,
  /\bB\.?\s*Summary\b/,
  /\*\s*END\s+OF\b/i,
  /\bGrand\s+Total\b/i,
  /^\+X?\d+\s+more\s+transactions/i,
]

function isFooter(line: string): boolean {
  return FOOTER_RE.some(r => r.test(line))
}

function isAmount(token: string): { valid: true; raw: string } | { valid: false } {
  if (token === '-' || token === '--' || token === '\u2014') return { valid: true, raw: token }
  const clean = token.replace(/,/g, '').trim()
  if (/^-?[\d,]+\.\d{2}$/.test(clean)) return { valid: true, raw: token }
  // Handle trailing Cr/Dr (e.g. 1234.56Cr, 1234.56Dr)
  const sdr = clean.match(/^(-?[\d,]+\.\d{2})(Cr|Dr)\.?$/i)
  if (sdr) return { valid: true, raw: sdr[1] }
  return { valid: false }
}

function parseAmount(token: string): number {
  let s = token.replace(/,/g, '').trim()
  if (s.endsWith('-')) s = '-' + s.slice(0, -1)
  // Strip trailing Cr/Dr
  s = s.replace(/(Cr|Dr)\.?$/i, '')
  return parseFloat(s)
}

// ---------------------------------------------------------------------------
// Date parsing — tries DD/MM/YYYY first (Indian convention)
// ---------------------------------------------------------------------------

function parseDate(raw: string): string | null {
  const m = raw.match(DATE_RE)
  if (!m) return null
  let [, a, b, c] = m
  const y = c.length === 4 ? c : '20' + c
  const p1 = parseInt(a, 10)
  const p2 = parseInt(b, 10)

  if (p1 > 12 && p2 <= 12) return `${a.padStart(2, '0')}/${b.padStart(2, '0')}/${y}`
  if (p2 > 12 && p1 <= 12) return `${b.padStart(2, '0')}/${a.padStart(2, '0')}/${y}`
  return `${a.padStart(2, '0')}/${b.padStart(2, '0')}/${y}`
}

/** Returns first date match with its position in the string. */
function findDate(line: string): { date: string; endIdx: number } | null {
  const m = line.match(DATE_RE)
  if (!m) return null
  const date = parseDate(m[0])
  if (!date) return null
  return { date, endIdx: m.index! + m[0].length }
}

// ---------------------------------------------------------------------------
// Amount extraction — right-to-left scan for the last 2-3 monetary values
// ---------------------------------------------------------------------------

function extractAmounts(tokens: string[]): { debit: number; credit: number; balance: number } {
  const amounts: { val: number; idx: number }[] = []

  for (let i = 0; i < tokens.length; i++) {
    const r = isAmount(tokens[i])
    if (r.valid) {
      amounts.push({ val: parseAmount(r.raw), idx: i })
    }
  }

  if (amounts.length === 0) return { debit: 0, credit: 0, balance: 0 }

  if (amounts.length === 1) return { debit: 0, credit: 0, balance: Math.abs(amounts[0].val) }

  const balance = Math.abs(amounts[amounts.length - 1].val)

  if (amounts.length === 2) {
    const v0 = amounts[0].val
    if (v0 < 0) return { debit: Math.abs(v0), credit: 0, balance }
    return { debit: 0, credit: v0, balance }
  }

  // 3+ — rightmost is balance, middle is debit or credit, next-left is the other
  const v3 = amounts[amounts.length - 3].val
  const v2 = amounts[amounts.length - 2].val

  // Check for negative signs  (debit = negative)
  if (v3 < 0 && v2 >= 0) return { debit: Math.abs(v3), credit: v2, balance }
  if (v2 < 0 && v3 >= 0) return { debit: Math.abs(v2), credit: v3, balance }

  // One is zero — the non-zero is whichever column the user had
  if (v3 === 0 && v2 > 0) return { debit: 0, credit: v2, balance }
  if (v2 === 0 && v3 > 0) return { debit: v3, credit: 0, balance }

  // Both positive — try context: look for Dr/Cr around these tokens
  const ctxEnd = amounts[amounts.length - 3].idx
  const ctxStart = Math.max(0, ctxEnd - 3)
  const ctx = tokens.slice(ctxStart, ctxEnd).join(' ').toLowerCase()
  if (/\bdr\b/.test(ctx)) return { debit: Math.abs(v3), credit: v2, balance }
  if (/\bcr\b/.test(ctx)) return { debit: Math.abs(v2), credit: v3, balance }

  // Default: larger = credit (deposit), smaller = debit
  if (v3 > v2) return { debit: v2, credit: v3, balance }
  return { debit: v3, credit: v2, balance }
}

// ---------------------------------------------------------------------------
// Reference / channel helpers
// ---------------------------------------------------------------------------

function findReference(desc: string): string {
  const m = desc.match(/\b(\d{10,16})\b/)
  if (m) return m[1]
  const m2 = desc.match(/\b(?:REF|CHQ|NEFT|IMPS|RTGS|UTR)[\s\/-]?(\w{6,20})\b/i)
  if (m2) return m2[1].toUpperCase()
  return ''
}

const CHANNELS = ['UPI', 'NEFT', 'IMPS', 'RTGS', 'CHQ', 'CASH', 'ATM', 'POS', 'ECS', 'IB', 'FT', 'CENTRAL OFF']
function findChannel(desc: string): string {
  const upper = desc.toUpperCase()
  for (const ch of CHANNELS) {
    if (new RegExp('\\b' + ch + '\\b').test(upper)) return ch
  }
  return ''
}

// ---------------------------------------------------------------------------
// Core parser
// ---------------------------------------------------------------------------

export function processRawText(rawText: string): ParseResult {
  const lines = rawText.split('\n').map(l => l.trim()).filter(l => l.length > 0)

  const transactions: Transaction[] = []
  const errors: ParseError[] = []
  let accountNo = ''
  let startDate = ''
  let endDate = ''
  // Phase 1 — metadata + header detection
  let dataStart = -1

  for (let i = 0; i < lines.length; i++) {
    const ln = lines[i]

    // Account number
    const ac = ln.match(/(?:Account|A\/c|Account Number)[\s#:.]*(?:No\.?|Number)?\s*(\d{4,20})/i)
    if (ac) accountNo = ac[1]

    // Date range
    const dr = ln.match(
      /(\d{1,2}[\/\-.]\d{1,2}[\/\-.]\d{2,4})\s+(?:to|[-\u2013])\s+(\d{1,2}[\/\-.]\d{1,2}[\/\-.]\d{2,4})/
    )
    if (dr && (ln.toLowerCase().includes('statement') || ln.toLowerCase().includes('from') || i < 10)) {
      const d1 = parseDate(dr[1])
      const d2 = parseDate(dr[2])
      if (d1 && d2) { startDate = d1; endDate = d2 }
    }

    // Header row — 3+ column keywords
    const matched: string[] = []
    for (const kw of HEADER_KEYWORDS) {
      if (kw.re.test(ln)) matched.push(kw.label)
    }
    if (matched.length >= 3) {
      dataStart = i + 1
    }
  }

  // Fallback: find first date line
  if (dataStart < 0) {
    for (let i = 0; i < lines.length; i++) {
      if (findDate(lines[i])) { dataStart = i; break }
    }
  }

  if (dataStart < 0) {
    console.warn('[Parser] No data rows found.', rawText.substring(0, 300))
    return { transactions, errors, accountNo: accountNo || 'Unknown', startDate, endDate }
  }

  // Skip past header-artifact rows (divider lines, page numbers, sr/sl header)
  let rowStart = dataStart
  for (let i = dataStart; i < Math.min(dataStart + 6, lines.length); i++) {
    if (/^Page\s+\d+/i.test(lines[i])) continue
    if (/^[-\u2013=]{3,}$/.test(lines[i])) continue
    if (/^(Sr|Sl|#)\s/i.test(lines[i])) continue
    if (findDate(lines[i])) { rowStart = i; break }
  }

  // Phase 2 — parse rows
  type Acc = {
    date: string
    descParts: string[]
    refNo: string
    channel: string
    debit: number
    credit: number
    balance: number
  }
  let acc: Acc | null = null

  function flush(): void {
    if (!acc) return
    const desc = acc.descParts.join(' ').replace(/\s+/g, ' ').trim()
    if (!desc) { acc = null; return }
    transactions.push({
      id: generateId(),
      srNo: 0,
      date: acc.date,
      description: desc,
      referenceNo: acc.refNo || findReference(desc),
      debit: acc.debit,
      credit: acc.credit,
      balance: acc.balance,
      channel: acc.channel || findChannel(desc),
      category: 'Other',
    })
    acc = null
  }

  for (let i = rowStart; i < lines.length; i++) {
    const ln = lines[i]

    if (isFooter(ln)) break
    if (/^Page\s+\d+/i.test(ln)) continue
    if (/^[-\u2013=]{3,}$/.test(ln)) continue

    const fd = findDate(ln)

    if (!fd) {
      if (acc) {
        // Continuation line — but check if it's the next txn's prefix
        if (/^(UPI|NEFT|IMPS|RTGS|CHQ|CASH|ATM|POS|ECS|IB|FT)\s+\d/i.test(ln)) {
          flush()
        } else {
          acc.descParts.push(ln)
        }
      }
      continue
    }

    // Flush previous
    flush()

    // Parse this transaction line
    const afterDate = ln.substring(fd.endIdx).trim()
    const tokens = afterDate.split(/\s+/)

    // Find amount region: scan right-to-left for 3 amount-like tokens
    let amountStart = tokens.length
    let found = 0
    for (let j = tokens.length - 1; j >= 0; j--) {
      if (isAmount(tokens[j]).valid) {
        found++
        amountStart = j
        if (found >= 3) break
      } else if (found > 0) {
        // Non-amount after amounts means we've gone too far
        break
      }
    }

    // Description = tokens before amounts
    const descTokens = tokens.slice(0, Math.max(0, amountStart))
    let desc = descTokens.join(' ')

    // Pick up any text before the date match as description prefix
    // The date match is at some position m.index. So before-date = ln.substring(0, m.index)
    const dateMatch = ln.match(DATE_RE)
    if (dateMatch) {
      const prefix = ln.substring(0, dateMatch.index!).trim()
      if (prefix) {
        const n = parseInt(prefix, 10)
        if (!isNaN(n) && n > 0 && n < 100000) {
          // It's a serial number — ignore
        } else {
          desc = prefix + ' ' + desc
        }
      }
    }

    // Extract amounts from full line
    const fullTokens = ln.split(/\s+/)
    // Find first amount index from right
    let firstAmt = fullTokens.length
    let amtFound = 0
    for (let j = fullTokens.length - 1; j >= 0; j--) {
      if (isAmount(fullTokens[j]).valid) {
        amtFound++
        firstAmt = j
        if (amtFound >= 3) break
      } else if (amtFound > 0) {
        break
      }
    }

    // Extract amounts from the suffix starting at firstAmt
    const amtTokens = fullTokens.slice(firstAmt)
    const { debit, credit, balance } = extractAmounts(amtTokens)

    acc = {
      date: fd.date,
      descParts: [desc],
      refNo: findReference(desc),
      channel: findChannel(desc),
      debit,
      credit,
      balance,
    }
  }

  flush()

  if (transactions.length === 0) {
    console.warn('[Parser] No transactions parsed.', rawText.substring(0, 300))
  }

  return {
    transactions,
    errors,
    accountNo: accountNo || 'Unknown',
    startDate: startDate || '',
    endDate: endDate || '',
  }
}

// ---------------------------------------------------------------------------
// Stats
// ---------------------------------------------------------------------------

export function calculateStats(transactions: Transaction[]) {
  const totalIncome = transactions.reduce((sum, t) => sum + t.credit, 0)
  const totalExpenses = transactions.reduce((sum, t) => sum + t.debit, 0)
  const netBalance = totalIncome - totalExpenses
  const count = transactions.length
  return { totalIncome, totalExpenses, netBalance, count }
}

export function calculateCategoryBreakdown(transactions: Transaction[]): CategoryBreakdown[] {
  const expenses = transactions.filter(t => t.debit > 0)
  const total = expenses.reduce((s, t) => s + t.debit, 0)
  const grouped: Record<string, { total: number; count: number }> = {}
  for (const t of expenses) {
    if (!grouped[t.category]) grouped[t.category] = { total: 0, count: 0 }
    grouped[t.category].total += t.debit
    grouped[t.category].count++
  }
  return Object.entries(grouped)
    .map(([category, d]) => ({ category, total: d.total, count: d.count, percentage: total > 0 ? Math.round((d.total / total) * 100) : 0 }))
    .sort((a, b) => b.total - a.total)
}

export function calculateDailySpending(transactions: Transaction[]) {
  const daily: Record<string, number> = {}
  for (const t of transactions) {
    if (t.debit > 0) daily[t.date] = (daily[t.date] || 0) + t.debit
  }
  return Object.entries(daily)
    .map(([date, amount]) => ({ date, amount }))
    .sort((a, b) => a.date.localeCompare(b.date))
}
