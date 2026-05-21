import { useCallback, useState, useMemo } from 'react'
import { generateDemoPeriods } from './services/DemoData'
import { TopBar } from './components/TopBar'
import { MobileLayout } from './components/MobileLayout'
import { BottomNav } from './components/BottomNav'
import type { TabId } from './components/BottomNav'
import { AppFooter, type InfoPage } from './components/AppFooter'
import { About } from './pages/About'
import { Privacy } from './pages/Privacy'
import { Terms } from './pages/Terms'
import { StatsCards } from './components/StatsCards'
import { Charts } from './components/Charts'
import { CategoryTable } from './components/CategoryTable'
import { TransactionTable } from './components/TransactionTable'
import { RecurringInsights } from './components/RecurringInsights'
import { MonthComparison } from './components/MonthComparison'
import { BudgetTracker } from './components/BudgetTracker'
import { HealthScoreCard } from './components/HealthScoreCard'
import { InsightsFeed } from './components/InsightsFeed'
import { InstallPWA } from './components/InstallPWA'
import { EmptyState } from './components/EmptyState'
import { PasswordDialog } from './components/PasswordDialog'
import { useStatement } from './hooks/useStatement'
import { useCategories } from './hooks/useCategories'
import { exportToPDF } from './services/PDFExporter'
import { loadStatement, saveStatement, clearAllExtended } from './services/Storage'
import type { Transaction } from './types'
import { AlertTriangle } from 'lucide-react'

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

const formatPeriod = (p: string) => {
  const [year, month] = p.split('-')
  return `${MONTHS[parseInt(month, 10) - 1]} ${year}`
}

export default function App() {
  const {
    statement, periods, loading, error, stats,
    categoryBreakdown, dailySpending, upload,
    switchStatement, setError,
    passwordRequired, passwordIncorrect,
    submitPassword, cancelPassword,
    refreshPeriods, clearAll,
    uploadCSV, healthScore, insights, dismissInsight,
  } = useStatement()

  const [, setRefreshKey] = useState(0)
  const [infoPage, setInfoPage] = useState<InfoPage>(null)
  const [activeTab, setActiveTab] = useState<TabId>('dashboard')

  const categories = useCategories(
    statement?.transactions || [],
    statement?.period || '',
    useCallback(() => setRefreshKey(k => k + 1), [])
  )

  const currentIdx = statement ? periods.indexOf(statement.period) : -1
  const previousPeriod = currentIdx >= 0 && currentIdx < periods.length - 1
    ? periods[currentIdx + 1]
    : null

  const previousTransactions = useMemo<Transaction[]>(() => {
    if (!previousPeriod) return []
    const stmt = loadStatement(previousPeriod)
    return stmt?.transactions || []
  }, [previousPeriod])

  const allTransactions = useMemo<Transaction[]>(() => {
    const all: Transaction[] = []
    const seen = new Set<string>()
    if (statement) {
      all.push(...statement.transactions)
      seen.add(statement.period)
    }
    for (const p of periods) {
      if (seen.has(p)) continue
      const stmt = loadStatement(p)
      if (stmt) all.push(...stmt.transactions)
    }
    return all
  }, [statement, periods])

  const handleLoadDemo = useCallback(() => {
    const statements = generateDemoPeriods()
    for (const stmt of statements) {
      saveStatement(stmt)
    }
    refreshPeriods()
    switchStatement(statements[0].period)
  }, [refreshPeriods, switchStatement])

  const [moreClearConfirm, setMoreClearConfirm] = useState(false)

  const handleUploadAny = useCallback((file: File) => {
    if (file.type === 'text/csv' || file.name.endsWith('.csv')) {
      uploadCSV(file)
    } else {
      upload(file)
    }
  }, [upload, uploadCSV])

  const handleExport = () => {
    if (!statement || !stats || !categoryBreakdown) return
    exportToPDF(
      statement.transactions,
      stats,
      categoryBreakdown,
      statement.period,
      statement.accountNo
    )
  }

  return (
    <div className="grain flex min-h-screen flex-col bg-background pb-safe lg:pb-0">
      <TopBar
        period={statement?.period ?? ''}
        periods={periods}
        onUpload={handleUploadAny}
        onExport={handleExport}
        onSwitchPeriod={switchStatement}
        onClearAll={() => setMoreClearConfirm(true)}
        loading={loading}
      />
      {error && (
        <div className="mx-auto mt-4 max-w-lg rounded-none border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive animate-scale-in" role="alert" aria-live="polite">
          <span className="mr-2">{error}</span>
          <button onClick={() => setError(null)} className="underline underline-offset-2 transition-colors hover:text-destructive/80 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-destructive rounded-none">Dismiss</button>
        </div>
      )}
      {!statement ? (
          <EmptyState onUpload={handleUploadAny} onLoadDemo={handleLoadDemo} loading={loading} />
      ) : (
        <>
          <MobileLayout
            activeTab={activeTab}
            dashboard={
              <>
                {stats && (
                  <div className="opacity-0-init animate-slide-up stagger-1">
                    <StatsCards
                      totalIncome={stats.totalIncome}
                      totalExpenses={stats.totalExpenses}
                      netBalance={stats.netBalance}
                      count={stats.count}
                    />
                  </div>
                )}
                {dailySpending && categoryBreakdown && (
                  <div className="opacity-0-init animate-slide-up stagger-2">
                    <div className="section-rule" />
                    <Charts dailySpending={dailySpending} categoryBreakdown={categoryBreakdown} />
                  </div>
                )}
                {healthScore && (
                  <div className="opacity-0-init animate-slide-up stagger-3">
                    <div className="section-rule" />
                    <HealthScoreCard score={healthScore} />
                  </div>
                )}
              </>
            }
            transactions={
              <div className="opacity-0-init animate-slide-up stagger-3">
                <TransactionTable transactions={statement.transactions} defaultOpen />
              </div>
            }
            insights={
              <>
                <div className="opacity-0-init animate-slide-up stagger-2">
                  <InsightsFeed insights={insights} onDismiss={dismissInsight} />
                </div>
                <div className="opacity-0-init animate-slide-up stagger-3">
                  <RecurringInsights transactions={allTransactions} />
                </div>
                <div className="opacity-0-init animate-slide-up stagger-4">
                  <MonthComparison
                    currentTransactions={statement.transactions}
                    previousTransactions={previousTransactions}
                    currentPeriod={statement.period}
                    previousPeriod={previousPeriod}
                  />
                </div>
                {categoryBreakdown && (
                  <div className="opacity-0-init animate-slide-up stagger-5">
                    <CategoryTable
                      transactions={statement.transactions}
                      onCategoryChange={categories.changeCategory}
                    />
                  </div>
                )}
                {categoryBreakdown && (
                  <div className="opacity-0-init animate-slide-up stagger-6">
                    <BudgetTracker
                      period={statement.period}
                      spentByCategory={(() => {
                        const map = new Map<string, number>()
                        for (const t of statement.transactions) {
                          if (t.debit > 0) map.set(t.category, (map.get(t.category) || 0) + t.debit)
                        }
                        return map
                      })()}
                    />
                  </div>
                )}
              </>
            }
            more={
              <div className="opacity-0-init animate-slide-up stagger-6">
                <div className="space-y-0">
                  <div className="editorial-card">
                    <p className="label-xs mb-2">Current Period</p>
                    <p className="number-display text-3xl text-foreground">{statement ? formatPeriod(statement.period) : '\u2014'}</p>
                    {statement?.accountNo && <p className="mt-1 text-xs text-muted-foreground/50">{statement.accountNo}</p>}
                  </div>
                  <div className="editorial-card">
                    <button
                      onClick={() => setMoreClearConfirm(true)}
                      className="flex items-center gap-2 text-sm text-destructive hover:text-destructive/80 transition-colors btn-press"
                    >
                      <AlertTriangle className="size-4" aria-hidden="true" />
                      Clear All Data
                    </button>
                    <p className="text-xs text-muted-foreground/40 mt-1">This will permanently delete all statements and insights.</p>
                  </div>
                </div>
              </div>
            }
          />
          <BottomNav active={activeTab} onTab={setActiveTab} />
        </>
      )}
      {infoPage && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-background/80 backdrop-blur-sm" style={{ overscrollBehavior: 'contain' }}>
          <div className="mx-auto w-full max-w-3xl px-6 py-12 pb-24 sm:pb-8">
            <div className="relative rounded-none border border-border bg-card p-6 sm:p-8 shadow-lg">
              <button
                onClick={() => setInfoPage(null)}
                className="absolute right-4 top-4 flex size-8 items-center justify-center text-muted-foreground/40 transition-colors hover:text-foreground hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-foreground rounded-none"
                aria-label="Close"
              >
                ✕
              </button>
              {infoPage === 'about' && <About />}
              {infoPage === 'privacy' && <Privacy />}
              {infoPage === 'terms' && <Terms />}
            </div>
          </div>
        </div>
      )}
      <AppFooter onNavigate={setInfoPage} hideOnMobile={!!statement} />
      <InstallPWA />
      {passwordRequired && (
        <PasswordDialog
          incorrect={passwordIncorrect}
          onSubmit={submitPassword}
          onCancel={cancelPassword}
        />
      )}
      {moreClearConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/70 backdrop-blur-sm">
          <div className="mx-4 max-w-sm animate-scale-in rounded-none border border-border bg-card p-6 shadow-lg">
            <div className="mb-4 flex size-10 items-center justify-center rounded-none bg-destructive/10">
              <AlertTriangle className="size-5 text-destructive" />
            </div>
            <h3 className="mb-2 text-lg font-bold tracking-tight">Clear all data?</h3>
            <p className="mb-6 text-sm text-muted-foreground">
              This will permanently delete all uploaded statements, categories, and insights. This action cannot be undone.
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setMoreClearConfirm(false)}
                className="rounded-none border border-border bg-transparent px-4 py-2 text-sm font-medium transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-foreground"
              >
                Cancel
              </button>
              <button
                onClick={() => { clearAll(); clearAllExtended(); setMoreClearConfirm(false) }}
                className="rounded-none bg-destructive px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-destructive/90 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-destructive"
              >
                Delete everything
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
