import { useCallback } from 'react'
import type { Transaction } from '../types'
import { saveCategory } from '../services/Storage'
import { DEFAULT_CATEGORIES } from '../services/CategoryManager'

export function useCategories(_transactions: Transaction[], period: string, onUpdate: () => void) {
  const changeCategory = useCallback((transactionId: string, category: string) => {
    saveCategory(period, transactionId, category)
    onUpdate()
  }, [period, onUpdate])

  return { categories: DEFAULT_CATEGORIES, changeCategory }
}
