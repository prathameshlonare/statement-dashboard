import type { Statement, Transaction, Insight } from '../types'

const STATEMENT_PREFIX = 'statement_'
const CATEGORY_PREFIX = 'categories_'
const LAST_VIEWED_KEY = 'lastViewedPeriod'

interface CategoryMap {
  [transactionId: string]: string
}

export function saveStatement(statement: Statement): void {
  try {
    localStorage.setItem(STATEMENT_PREFIX + statement.period, JSON.stringify(statement))
    localStorage.setItem(LAST_VIEWED_KEY, statement.period)
  } catch (e) {
    if (e instanceof DOMException && e.name === 'QuotaExceededError') {
      throw new Error('Storage full. Delete old statements to continue.')
    }
    throw e
  }
}

export function loadStatement(period: string): Statement | null {
  try {
    const raw = localStorage.getItem(STATEMENT_PREFIX + period)
    if (!raw) return null
    const statement: Statement = JSON.parse(raw)
    statement.transactions = loadCategories(period, statement.transactions)
    return statement
  } catch {
    localStorage.removeItem(STATEMENT_PREFIX + period)
    localStorage.removeItem(CATEGORY_PREFIX + period)
    return null
  }
}

export function loadLastViewedStatement(): Statement | null {
  const period = localStorage.getItem(LAST_VIEWED_KEY)
  if (!period) return null
  return loadStatement(period)
}

export function listStatementPeriods(): string[] {
  const periods: string[] = []
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i)
    if (key && key.startsWith(STATEMENT_PREFIX)) {
      periods.push(key.slice(STATEMENT_PREFIX.length))
    }
  }
  return periods.sort().reverse()
}

export function deleteStatement(period: string): void {
  localStorage.removeItem(STATEMENT_PREFIX + period)
  localStorage.removeItem(CATEGORY_PREFIX + period)
  const lastViewed = localStorage.getItem(LAST_VIEWED_KEY)
  if (lastViewed === period) {
    const periods = listStatementPeriods()
    localStorage.setItem(LAST_VIEWED_KEY, periods[0] || '')
  }
}

export function saveCategory(period: string, transactionId: string, category: string): void {
  const key = CATEGORY_PREFIX + period
  let map: CategoryMap = {}
  try {
    const raw = localStorage.getItem(key)
    if (raw) map = JSON.parse(raw)
  } catch {
    map = {}
  }
  map[transactionId] = category
  localStorage.setItem(key, JSON.stringify(map))
}

function loadCategories(period: string, transactions: Transaction[]): Transaction[] {
  try {
    const raw = localStorage.getItem(CATEGORY_PREFIX + period)
    if (!raw) return transactions
    const map: CategoryMap = JSON.parse(raw)
    return transactions.map(t => ({
      ...t,
      category: map[t.id] || t.category
    }))
  } catch {
    return transactions
  }
}

const BUDGET_PREFIX = 'budget_'
const MERCHANT_PREFIX = 'merchant_rules_'
const INSIGHTS_PREFIX = 'insights_'

export function saveBudget(period: string, budget: Record<string, number>): void {
  localStorage.setItem(BUDGET_PREFIX + period, JSON.stringify(budget))
}

export function loadBudget(period: string): Record<string, number> | null {
  const raw = localStorage.getItem(BUDGET_PREFIX + period)
  if (!raw) return null
  try { return JSON.parse(raw) } catch { return null }
}

export function deleteBudget(period: string): void {
  localStorage.removeItem(BUDGET_PREFIX + period)
}

export function saveMerchantRules(rules: Record<string, string[]>): void {
  localStorage.setItem(MERCHANT_PREFIX + 'global', JSON.stringify(rules))
}

export function loadMerchantRules(): Record<string, string[]> {
  const raw = localStorage.getItem(MERCHANT_PREFIX + 'global')
  if (!raw) return {}
  try { return JSON.parse(raw) } catch { return {} }
}

export function saveInsights(period: string, insights: Insight[]): void {
  localStorage.setItem(INSIGHTS_PREFIX + period, JSON.stringify(insights))
}

export function loadInsights(period: string): Insight[] {
  const raw = localStorage.getItem(INSIGHTS_PREFIX + period)
  if (!raw) return []
  try { return JSON.parse(raw) } catch { return [] }
}

export function clearAllExtended(): void {
  const periods = listStatementPeriods()
  for (const p of periods) {
    deleteStatement(p)
  }
  const keysToRemove: string[] = []
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i)
    if (key && (
      key.startsWith(BUDGET_PREFIX) ||
      key.startsWith(MERCHANT_PREFIX) ||
      key.startsWith(INSIGHTS_PREFIX)
    )) {
      keysToRemove.push(key)
    }
  }
  keysToRemove.forEach(k => localStorage.removeItem(k))
}
