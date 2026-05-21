import { useState, useCallback, useEffect } from 'react'
import { saveBudget, loadBudget } from '../services/Storage'
import { DEFAULT_CATEGORIES } from '../services/CategoryManager'

export function useBudget(period: string) {
  const [budget, setBudget] = useState<Record<string, number>>({})

  useEffect(() => {
    const saved = loadBudget(period)
    setBudget(saved || {})
  }, [period])

  const setCategoryBudget = useCallback((category: string, amount: number) => {
    setBudget(prev => {
      const next = { ...prev, [category]: amount }
      saveBudget(period, next)
      return next
    })
  }, [period])

  const removeCategoryBudget = useCallback((category: string) => {
    setBudget(prev => {
      const next = { ...prev }
      delete next[category]
      saveBudget(period, next)
      return next
    })
  }, [period])

  const getBudgetStatus = useCallback((category: string, spent: number) => {
    const limit = budget[category]
    if (!limit || limit <= 0) return { status: 'none' as const, pct: 0, remaining: 0 }
    const pct = (spent / limit) * 100
    const remaining = limit - spent
    const status = pct > 100 ? 'exceeded' as const : pct > 80 ? 'warning' as const : 'on-track' as const
    return { status, pct, remaining }
  }, [budget])

  return {
    budget, setCategoryBudget, removeCategoryBudget, getBudgetStatus,
    defaultCategories: DEFAULT_CATEGORIES,
  }
}
