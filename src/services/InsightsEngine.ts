import type { Transaction, Insight, CategoryBreakdown } from '../types'
import { generateId } from '../utils/generateId'

function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount)
}

interface InsightsInput {
  transactions: Transaction[]
  categoryBreakdown: CategoryBreakdown[]
  stats: { totalIncome: number; totalExpenses: number; netBalance: number; count: number }
  previousTransactions?: Transaction[]
  budget?: Record<string, number> | null
}

export function generateInsights(input: InsightsInput): Insight[] {
  const insights: Insight[] = []
  const { transactions, categoryBreakdown, stats, previousTransactions, budget } = input

  // 1. Biggest expense category
  if (categoryBreakdown.length > 0) {
    const top = categoryBreakdown[0]
    const pctOfIncome = stats.totalIncome > 0 ? Math.round((top.total / stats.totalIncome) * 100) : 0
    if (pctOfIncome > 30) {
      insights.push({
        id: generateId(), type: 'spike', title: `${top.category} dominates your spending`,
        body: `${top.category} accounts for ${pctOfIncome}% of your income (${formatINR(top.total)}). Consider setting a budget cap.`,
        severity: 'alert', period: '', dismissed: false,
      })
    } else {
      insights.push({
        id: generateId(), type: 'milestone', title: `Top expense: ${top.category}`,
        body: `${formatINR(top.total)} spent on ${top.category} across ${top.count} transactions.`,
        severity: 'info', period: '', dismissed: false,
      })
    }
  }

  // 2. Savings rate insight
  const savingsRate = stats.totalIncome > 0 ? ((stats.totalIncome - stats.totalExpenses) / stats.totalIncome) * 100 : 0
  if (savingsRate < 10 && stats.totalIncome > 0) {
    insights.push({
      id: generateId(), type: 'alert', title: 'Low savings rate',
      body: `You're saving only ${savingsRate.toFixed(1)}% of your income. Aim for at least 20%.`,
      severity: 'alert', period: '', dismissed: false,
    })
  } else if (savingsRate >= 30) {
    insights.push({
      id: generateId(), type: 'milestone', title: 'Excellent savings rate',
      body: `You're saving ${savingsRate.toFixed(1)}% of your income (${formatINR(stats.netBalance)}). Well above the recommended 20%.`,
      severity: 'info', period: '', dismissed: false,
    })
  }

  // 3. Month-over-month spikes
  if (previousTransactions && previousTransactions.length > 0) {
    const prevTotal = previousTransactions.reduce((s, t) => s + t.debit, 0)
    const currTotal = stats.totalExpenses
    if (prevTotal > 0) {
      const changePct = Math.round(((currTotal - prevTotal) / prevTotal) * 100)
      if (changePct > 25) {
        insights.push({
          id: generateId(), type: 'spike', title: 'Spending increased significantly',
          body: `Your expenses are up ${changePct}% compared to last month (+${formatINR(currTotal - prevTotal)}).`,
          severity: 'warning', period: '', dismissed: false,
        })
      } else if (changePct < -15) {
        insights.push({
          id: generateId(), type: 'trend', title: 'Spending decreased',
          body: `Great job! Your expenses dropped ${Math.abs(changePct)}% compared to last month.`,
          severity: 'info', period: '', dismissed: false,
        })
      }
    }

    // Category spikes
    const prevByCategory = new Map<string, number>()
    for (const t of previousTransactions) {
      if (t.debit > 0) prevByCategory.set(t.category, (prevByCategory.get(t.category) || 0) + t.debit)
    }
    const currByCategory = new Map<string, number>()
    for (const t of transactions) {
      if (t.debit > 0) currByCategory.set(t.category, (currByCategory.get(t.category) || 0) + t.debit)
    }
    for (const [cat, curr] of currByCategory) {
      const prev = prevByCategory.get(cat) || 0
      if (prev > 0) {
        const pctChange = Math.round(((curr - prev) / prev) * 100)
        if (pctChange > 40 && curr > prev + 1000) {
          insights.push({
            id: generateId(), type: 'spike', title: `${cat} spending up ${pctChange}%`,
            body: `You spent ${formatINR(curr)} on ${cat}, up from ${formatINR(prev)} last month.`,
            severity: 'warning', period: '', dismissed: false,
          })
        }
      }
    }
  }

  // 4. Budget alerts
  if (budget) {
    const spentByCategory = new Map<string, number>()
    for (const t of transactions) {
      if (t.debit > 0) spentByCategory.set(t.category, (spentByCategory.get(t.category) || 0) + t.debit)
    }
    for (const [cat, limit] of Object.entries(budget)) {
      if (limit <= 0) continue
      const spent = spentByCategory.get(cat) || 0
      const pct = (spent / limit) * 100
      if (pct > 100) {
        insights.push({
          id: generateId(), type: 'alert', title: `${cat} budget exceeded`,
          body: `You've spent ${formatINR(spent)} on ${cat}, which is ${Math.round(pct)}% of your ${formatINR(limit)} budget.`,
          severity: 'alert', period: '', dismissed: false,
        })
      } else if (pct > 80) {
        insights.push({
          id: generateId(), type: 'recommendation', title: `${cat} budget at ${Math.round(pct)}%`,
          body: `You've used ${formatINR(spent)} of your ${formatINR(limit)} ${cat} budget. ${formatINR(limit - spent)} remaining.`,
          severity: 'warning', period: '', dismissed: false,
        })
      }
    }
  }

  // 5. No income detected
  if (stats.totalIncome === 0 && transactions.length > 0) {
    insights.push({
      id: generateId(), type: 'anomaly', title: 'No income detected',
      body: 'No credit transactions found. This might be a credit card statement or the parser missed income entries.',
      severity: 'warning', period: '', dismissed: false,
    })
  }

  const severityOrder = { alert: 0, warning: 1, info: 2 }
  insights.sort((a, b) => (severityOrder[a.severity] ?? 3) - (severityOrder[b.severity] ?? 3))
  return insights
}
