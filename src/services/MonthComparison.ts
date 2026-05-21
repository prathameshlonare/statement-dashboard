import type { Transaction, CategoryBreakdown } from '../types'
import { calculateStats, calculateCategoryBreakdown } from './TransactionProcessor'

export interface PeriodSummary {
  period: string
  totalIncome: number
  totalExpenses: number
  netSavings: number
  savingsRate: number
  count: number
  categoryBreakdown: CategoryBreakdown[]
}

export interface MetricDelta {
  current: number
  previous: number
  change: number
  changePct: number
}

export interface CategoryDelta {
  category: string
  current: number
  previous: number
  change: number
  changePct: number
}

export interface ComparisonResult {
  hasPrevious: boolean
  currentPeriod: string
  previousPeriod: string | null
  income: MetricDelta
  expenses: MetricDelta
  savings: MetricDelta
  savingsRate: MetricDelta
  count: MetricDelta
  categoryDeltas: CategoryDelta[]
  biggestIncrease: CategoryDelta | null
  biggestDecrease: CategoryDelta | null
}

function computePctChange(current: number, previous: number): number {
  if (previous === 0) return current > 0 ? 100 : 0
  return Math.round(((current - previous) / previous) * 100)
}

function computeDelta(current: number, previous: number): MetricDelta {
  return {
    current,
    previous,
    change: Math.round((current - previous) * 100) / 100,
    changePct: computePctChange(current, previous),
  }
}

export function comparePeriods(
  currentTransactions: Transaction[],
  previousTransactions: Transaction[],
  currentPeriod: string,
  previousPeriod: string | null
): ComparisonResult {
  const current = calculateStats(currentTransactions)
  const previous = previousTransactions.length > 0 ? calculateStats(previousTransactions) : null

  const currentCategories = calculateCategoryBreakdown(currentTransactions)
  const previousCategories = previous ? calculateCategoryBreakdown(previousTransactions) : []

  const currentSavingsRate = current.totalIncome > 0
    ? Math.round(((current.totalIncome - current.totalExpenses) / current.totalIncome) * 100)
    : 0

  const previousSavingsRate = previous && previous.totalIncome > 0
    ? Math.round(((previous.totalIncome - previous.totalExpenses) / previous.totalIncome) * 100)
    : 0

  // Category deltas
  const catMap = new Map<string, { current: number; previous: number }>()

  for (const c of currentCategories) {
    catMap.set(c.category, { current: c.total, previous: 0 })
  }
  for (const c of previousCategories) {
    const existing = catMap.get(c.category)
    if (existing) {
      existing.previous = c.total
    } else {
      catMap.set(c.category, { current: 0, previous: c.total })
    }
  }

  const categoryDeltas: CategoryDelta[] = []
  for (const [category, vals] of catMap) {
    categoryDeltas.push({
      category,
      current: vals.current,
      previous: vals.previous,
      change: Math.round((vals.current - vals.previous) * 100) / 100,
      changePct: computePctChange(vals.current, vals.previous),
    })
  }

  categoryDeltas.sort((a, b) => Math.abs(b.changePct) - Math.abs(a.changePct))

  let biggestIncrease: CategoryDelta | null = null
  let biggestDecrease: CategoryDelta | null = null

  for (const d of categoryDeltas) {
    if (d.current === 0 && d.previous === 0) continue
    if (d.current > 0 && d.changePct > 0) {
      if (!biggestIncrease || d.changePct > biggestIncrease.changePct) biggestIncrease = d
    }
    if (d.current > 0 && d.changePct < 0) {
      if (!biggestDecrease || d.changePct < biggestDecrease.changePct) biggestDecrease = d
    }
  }

  return {
    hasPrevious: !!previous,
    currentPeriod,
    previousPeriod,
    income: computeDelta(current.totalIncome, previous?.totalIncome || 0),
    expenses: computeDelta(current.totalExpenses, previous?.totalExpenses || 0),
    savings: computeDelta(current.totalIncome - current.totalExpenses, previous ? previous.totalIncome - previous.totalExpenses : 0),
    savingsRate: computeDelta(currentSavingsRate, previousSavingsRate),
    count: computeDelta(current.count, previous?.count || 0),
    categoryDeltas,
    biggestIncrease,
    biggestDecrease,
  }
}
