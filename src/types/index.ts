export interface Transaction {
  id: string
  srNo: number
  date: string
  description: string
  referenceNo: string
  debit: number
  credit: number
  balance: number
  channel: string
  category: string
}

export interface Statement {
  period: string
  accountNo: string
  startDate: string
  endDate: string
  transactions: Transaction[]
  createdAt: number
}

export interface CategoryBreakdown {
  category: string
  total: number
  count: number
  percentage: number
}

export interface Insight {
  id: string
  type: 'spike' | 'trend' | 'anomaly' | 'milestone' | 'recommendation'
  title: string
  body: string
  severity: 'info' | 'warning' | 'alert'
  period: string
  dismissed: boolean
}

export interface HealthScore {
  score: number
  breakdown: {
    savingsRate: number
    spendingConsistency: number
    budgetAdherence: number
    recurringLoad: number
    categoryDiversity: number
  }
  trend: 'up' | 'down' | 'stable'
}
