import { useState, useCallback, useEffect, useRef } from 'react'
import type { Statement, Insight, HealthScore } from '../types'
import { parsePDF, calculateStats, calculateCategoryBreakdown, calculateDailySpending } from '../services/TransactionProcessor'
import { saveStatement, loadStatement, loadLastViewedStatement, listStatementPeriods, deleteStatement as deleteStored, loadBudget } from '../services/Storage'
import type { PasswordReason } from '../services/PDFParser'
import { parseCSV } from '../services/CSVParser'
import { calculateHealthScore } from '../services/HealthScore'
import { generateInsights } from '../services/InsightsEngine'

export function useStatement() {
  const [statement, setStatement] = useState<Statement | null>(null)
  const [periods, setPeriods] = useState<string[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [passwordRequired, setPasswordRequired] = useState(false)
  const [passwordIncorrect, setPasswordIncorrect] = useState(false)

  const passwordResolverRef = useRef<((pw: string | null) => void) | null>(null)

  useEffect(() => {
    const last = loadLastViewedStatement()
    if (last) setStatement(last)
    setPeriods(listStatementPeriods())
  }, [])

  const upload = useCallback(async (file: File) => {
    setLoading(true)
    setError(null)
    setPasswordRequired(false)
    setPasswordIncorrect(false)

    try {
      const result = await parsePDF(file, async (reason: PasswordReason) => {
        return new Promise<string | null>((resolve) => {
          passwordResolverRef.current = resolve
          setPasswordRequired(true)
          setPasswordIncorrect(reason === 'incorrect_password')
        })
      })

      setPasswordRequired(false)

      if (!('transactions' in result)) {
        setError(result.error || 'Failed to parse PDF')
        return
      }

      const newStatement: Statement = {
        period: result.startDate
          ? result.startDate.substring(6, 10) + '-' + result.startDate.substring(3, 5)
          : `statement-${Date.now()}`,
        accountNo: result.accountNo,
        startDate: result.startDate,
        endDate: result.endDate,
        transactions: result.transactions,
        createdAt: Date.now()
      }

      saveStatement(newStatement)
      setStatement(newStatement)
      setPeriods(listStatementPeriods())
    } catch (e) {
      setPasswordRequired(false)
      setError('Failed to process PDF: ' + (e instanceof Error ? e.message : 'Unknown error'))
    } finally {
      setLoading(false)
    }
  }, [])

  const uploadCSV = useCallback(async (file: File) => {
    setLoading(true)
    setError(null)
    try {
      const result = await parseCSV(file)
      if (result.error) { setError(result.error); return }
      const newStatement: Statement = {
        period: `csv-${Date.now().toString().slice(0, 10)}`,
        accountNo: '', startDate: '', endDate: '',
        transactions: result.transactions, createdAt: Date.now(),
      }
      saveStatement(newStatement)
      setStatement(newStatement)
      setPeriods(listStatementPeriods())
    } catch (e) {
      setError('Failed to process CSV: ' + (e instanceof Error ? e.message : 'Unknown error'))
    } finally { setLoading(false) }
  }, [])

  const submitPassword = useCallback((password: string) => {
    passwordResolverRef.current?.(password)
    passwordResolverRef.current = null
  }, [])

  const cancelPassword = useCallback(() => {
    passwordResolverRef.current?.(null)
    passwordResolverRef.current = null
    setPasswordRequired(false)
  }, [])

  const switchStatement = useCallback((period: string) => {
    setError(null)
    try {
      const stmt = loadStatement(period)
      if (stmt) setStatement(stmt)
    } catch {
      setError('Failed to load statement')
    }
  }, [])

  const deleteStatement = useCallback((period: string) => {
    deleteStored(period)
    setPeriods(listStatementPeriods())
    if (statement?.period === period) {
      const periodsLeft = listStatementPeriods()
      if (periodsLeft.length > 0) {
        switchStatement(periodsLeft[0])
      } else {
        setStatement(null)
      }
    }
  }, [statement, switchStatement])

  const refreshPeriods = useCallback(() => {
    setPeriods(listStatementPeriods())
  }, [])

  const clearAll = useCallback(() => {
    const all = listStatementPeriods()
    for (const p of all) {
      deleteStored(p)
    }
    setPeriods([])
    setStatement(null)
    setError(null)
  }, [])

  const stats = statement ? calculateStats(statement.transactions) : null
  const categoryBreakdown = statement ? calculateCategoryBreakdown(statement.transactions) : null
  const dailySpending = statement ? calculateDailySpending(statement.transactions) : null

  const currentBudget = statement ? loadBudget(statement.period) : null
  const healthScore = statement ? calculateHealthScore(statement.transactions, currentBudget) : null
  const insights: Insight[] = statement ? generateInsights({
    transactions: statement.transactions,
    categoryBreakdown: categoryBreakdown || [],
    stats: stats || { totalIncome: 0, totalExpenses: 0, netBalance: 0, count: 0 },
    budget: currentBudget,
  }) : []
  const dismissInsight = useCallback((_id: string) => {
    // Insights are regenerated on each load, dismiss is session-only
  }, [])

  return {
    statement,
    periods,
    loading,
    error,
    stats,
    categoryBreakdown,
    dailySpending,
    passwordRequired,
    passwordIncorrect,
    upload,
    uploadCSV,
    switchStatement,
    deleteStatement,
    setError,
    submitPassword,
    cancelPassword,
    refreshPeriods,
    clearAll,
    healthScore,
    insights,
    dismissInsight,
    budget: currentBudget,
  }
}
