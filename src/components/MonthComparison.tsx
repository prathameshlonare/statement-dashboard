import { useState, memo } from 'react'
import { ChevronDown, TrendingUp, TrendingDown, Minus } from 'lucide-react'
import { comparePeriods } from '../services/MonthComparison'
import type { Transaction } from '../types'

interface MonthComparisonProps {
  currentTransactions: Transaction[]
  previousTransactions: Transaction[]
  currentPeriod: string
  previousPeriod: string | null
}

function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
  }).format(amount)
}

function formatPeriodLabel(period: string): string {
  const [y, m] = period.split('-')
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  return `${months[parseInt(m, 10) - 1]} ${y}`
}

const DeltaBadge = memo(function DeltaBadge({ changePct }: { changePct: number }) {
  if (changePct === 0) return <Minus className="size-3 text-muted-foreground/30" aria-hidden="true" />
  const up = changePct > 0
  return (
    <span className={`inline-flex items-center gap-0.5 text-[10px] font-bold uppercase tracking-wider ${up ? 'text-green-600' : 'text-red-600'}`}>
      {up ? <TrendingUp className="size-2.5" aria-hidden="true" /> : <TrendingDown className="size-2.5" aria-hidden="true" />}
      {Math.abs(changePct)}%
    </span>
  )
})

const MetricRow = memo(function MetricRow({ label, current, previous, changePct, format }: {
  label: string
  current: number
  previous: number
  change: number
  changePct: number
  format: (v: number) => string
}) {
  return (
    <div className="flex items-center justify-between py-2.5">
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <DeltaBadge changePct={changePct} />
        <span className="text-sm text-foreground">{label}</span>
      </div>
      <div className="flex shrink-0 items-center gap-4">
        <div className="text-right">
          <p className="number-display text-lg text-foreground">{format(current)}</p>
          <p className="text-[10px] text-muted-foreground/40">vs {format(previous)}</p>
        </div>
      </div>
    </div>
  )
})

export function MonthComparison({
  currentTransactions,
  previousTransactions,
  currentPeriod,
  previousPeriod,
}: MonthComparisonProps) {
  const [open, setOpen] = useState(false)

  const result = comparePeriods(currentTransactions, previousTransactions, currentPeriod, previousPeriod)

  const upCount = [
    result.income.changePct,
    result.expenses.changePct,
    result.savingsRate.changePct,
    result.count.changePct,
  ].filter(v => v > 0).length

  const downCount = [
    result.income.changePct,
    result.expenses.changePct,
    result.savingsRate.changePct,
    result.count.changePct,
  ].filter(v => v < 0).length

  return (
    <div className="editorial-card">
      <div className="cursor-pointer select-none flex items-center justify-between mb-2" onClick={() => setOpen(o => !o)}>
        <div className="flex items-center gap-2">
          <ChevronDown className={`expand-chevron size-4 text-muted-foreground/40 ${open ? 'open' : ''}`} aria-hidden="true" />
          <TrendingUp className="size-3.5 text-[hsl(var(--primary))]" aria-hidden="true" />
          <h3 className="label-xs mb-0">Month-over-Month</h3>
          {result.hasPrevious && (
            <>
              <span className="text-xs text-muted-foreground/50">{formatPeriodLabel(currentPeriod)}</span>
              <span className="text-[10px] text-muted-foreground/30">vs</span>
              <span className="text-xs text-muted-foreground/50">{formatPeriodLabel(previousPeriod!)}</span>
            </>
          )}
        </div>
        {result.hasPrevious && upCount + downCount > 0 && (
          <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider">
            {upCount > 0 && <span className="text-green-600">{upCount} ↑</span>}
            {downCount > 0 && <span className="text-red-600">{downCount} ↓</span>}
          </div>
        )}
      </div>
      <div className={`expand-grid ${open ? 'open' : ''}`}>
        <div>
          {result.hasPrevious ? (
            <div className="divide-y divide-border/40 stagger-list pt-2">
              <div className="animate-fade-in-stagger">
                <MetricRow
                  label="Income"
                  current={result.income.current}
                  previous={result.income.previous}
                  change={result.income.change}
                  changePct={result.income.changePct}
                  format={formatINR}
                />
              </div>
              <div className="animate-fade-in-stagger">
                <MetricRow
                  label="Expenses"
                  current={result.expenses.current}
                  previous={result.expenses.previous}
                  change={result.expenses.change}
                  changePct={result.expenses.changePct}
                  format={formatINR}
                />
              </div>
              <div className="animate-fade-in-stagger">
                <MetricRow
                  label="Savings"
                  current={result.savings.current}
                  previous={result.savings.previous}
                  change={result.savings.change}
                  changePct={result.savings.changePct}
                  format={formatINR}
                />
              </div>
              <div className="animate-fade-in-stagger">
                <MetricRow
                  label="Savings Rate"
                  current={result.savingsRate.current}
                  previous={result.savingsRate.previous}
                  change={result.savingsRate.change}
                  changePct={result.savingsRate.changePct}
                  format={v => `${v}%`}
                />
              </div>
              <div className="animate-fade-in-stagger">
                <MetricRow
                  label="Transactions"
                  current={result.count.current}
                  previous={result.count.previous}
                  change={result.count.change}
                  changePct={result.count.changePct}
                  format={v => v.toString()}
                />
              </div>

              {result.categoryDeltas.length > 0 && (
                <div className="pt-3">
                  <p className="mb-2 label-xs">Category Changes</p>
                  <div className="space-y-0.5 stagger-list">
                    {result.categoryDeltas.filter(d => d.current > 0 || d.previous > 0).map(d => {
                      const up = d.changePct > 0
                      const color = up
                        ? 'text-red-600'
                        : d.changePct < 0
                          ? 'text-green-600'
                          : 'text-muted-foreground'
                      return (
                        <div key={d.category} className="animate-fade-in-stagger flex items-center justify-between py-1.5 text-sm">
                          <div className="flex items-center gap-2">
                            {d.changePct !== 0 && (
                              up
                                ? <TrendingUp className={`size-3 ${color}`} aria-hidden="true" />
                                : <TrendingDown className={`size-3 ${color}`} aria-hidden="true" />
                            )}
                            <span className="text-foreground">{d.category}</span>
                          </div>
                          <div className="flex items-center gap-3">
                            <div className="text-right">
                              <span className="text-muted-foreground/50">{formatINR(d.previous)}</span>
                              <span className="mx-1.5 text-[10px] text-muted-foreground/20">→</span>
                              <span className="number-display text-base text-foreground">{formatINR(d.current)}</span>
                            </div>
                            {d.changePct !== 0 && (
                              <span className={`w-12 text-right text-[10px] font-bold uppercase tracking-wider ${color}`}>
                                {up ? '+' : ''}{d.changePct}%
                              </span>
                            )}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="py-10 text-center">
              <TrendingUp className="mx-auto mb-3 size-6 text-muted-foreground/20" aria-hidden="true" />
              <p className="text-sm text-muted-foreground">Upload another month to compare</p>
              <p className="mt-1 text-xs text-muted-foreground/40">
                Trends appear with 2+ statements
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
