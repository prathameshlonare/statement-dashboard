import type { Transaction, HealthScore } from '../types'

function calculateSavingsRate(transactions: Transaction[]): number {
  let income = 0, expenses = 0
  for (const t of transactions) {
    income += t.credit
    expenses += t.debit
  }
  if (income === 0) return 0
  return ((income - expenses) / income) * 100
}

function calculateSpendingConsistency(transactions: Transaction[]): number {
  const dailySpending = new Map<string, number>()
  for (const t of transactions) {
    if (t.debit > 0) dailySpending.set(t.date, (dailySpending.get(t.date) || 0) + t.debit)
  }
  const values = Array.from(dailySpending.values())
  if (values.length < 2) return 70
  const mean = values.reduce((a, b) => a + b, 0) / values.length
  const variance = values.reduce((sum, v) => sum + Math.pow(v - mean, 2), 0) / values.length
  const cv = mean > 0 ? Math.sqrt(variance) / mean : 0
  if (cv < 0.3) return 95
  if (cv < 0.5) return 85
  if (cv < 0.8) return 70
  if (cv < 1.2) return 55
  return 40
}

function calculateBudgetAdherence(transactions: Transaction[], budget: Record<string, number> | null): number {
  if (!budget || Object.keys(budget).length === 0) return 70
  const spentByCategory = new Map<string, number>()
  for (const t of transactions) {
    if (t.debit > 0 && t.category !== 'Other' && t.category !== 'Transfers') {
      spentByCategory.set(t.category, (spentByCategory.get(t.category) || 0) + t.debit)
    }
  }
  let totalScore = 0, count = 0
  for (const [category, limit] of Object.entries(budget)) {
    if (limit <= 0) continue
    const spent = spentByCategory.get(category) || 0
    const ratio = spent / limit
    if (ratio <= 0.5) totalScore += 100
    else if (ratio <= 0.75) totalScore += 90
    else if (ratio <= 1.0) totalScore += 75
    else if (ratio <= 1.25) totalScore += 50
    else if (ratio <= 1.5) totalScore += 30
    else totalScore += 10
    count++
  }
  return count > 0 ? Math.round(totalScore / count) : 70
}

function calculateRecurringLoad(transactions: Transaction[]): number {
  const totalDebit = transactions.reduce((sum, t) => sum + t.debit, 0)
  if (totalDebit === 0) return 80
  const amountGroups = new Map<number, number>()
  for (const t of transactions) {
    if (t.debit > 0) {
      const rounded = Math.round(t.debit / 100) * 100
      amountGroups.set(rounded, (amountGroups.get(rounded) || 0) + 1)
    }
  }
  let recurringTotal = 0
  for (const [amount, count] of amountGroups) {
    if (count >= 2) recurringTotal += amount * count
  }
  const ratio = recurringTotal / totalDebit
  if (ratio < 0.2) return 90
  if (ratio < 0.4) return 80
  if (ratio < 0.6) return 65
  if (ratio < 0.8) return 45
  return 30
}

function calculateCategoryDiversity(transactions: Transaction[]): number {
  const categories = new Set<string>()
  for (const t of transactions) {
    if (t.debit > 0) categories.add(t.category)
  }
  const count = categories.size
  if (count >= 5) return 90
  if (count >= 4) return 80
  if (count >= 3) return 65
  if (count >= 2) return 50
  return 30
}

export function calculateHealthScore(
  transactions: Transaction[],
  budget: Record<string, number> | null = null,
): HealthScore {
  const savingsRate = calculateSavingsRate(transactions)
  const spendingConsistency = calculateSpendingConsistency(transactions)
  const budgetAdherence = calculateBudgetAdherence(transactions, budget)
  const recurringLoad = calculateRecurringLoad(transactions)
  const categoryDiversity = calculateCategoryDiversity(transactions)

  const score = Math.round(
    savingsRate * 0.30 +
    spendingConsistency * 0.25 +
    budgetAdherence * 0.20 +
    recurringLoad * 0.15 +
    categoryDiversity * 0.10,
  )
  const clampedScore = Math.max(0, Math.min(100, score))
  const trend: 'up' | 'down' | 'stable' = clampedScore >= 70 ? 'up' : clampedScore >= 40 ? 'stable' : 'down'

  return {
    score: clampedScore,
    breakdown: {
      savingsRate: Math.round(savingsRate),
      spendingConsistency,
      budgetAdherence,
      recurringLoad,
      categoryDiversity,
    },
    trend,
  }
}
