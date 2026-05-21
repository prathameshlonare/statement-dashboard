import { useState, useMemo } from 'react'
import { ChevronDown, RepeatIcon } from 'lucide-react'
import { detectRecurringTransactions, type RecurringGroup } from '../services/RecurringDetector'
import type { Transaction } from '../types'

interface RecurringInsightsProps {
  transactions: Transaction[]
}

function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
  }).format(amount)
}

const FREQ_LABELS: Record<RecurringGroup['frequency'], string> = {
  weekly: 'Weekly',
  fortnightly: 'Fortnightly',
  monthly: 'Monthly',
  quarterly: 'Quarterly',
  unknown: 'Repeating',
}

const UPI_REGEX = /^upi\s+\d+\/[a-z]+\s*\/(.+?)(?:\/(?:pay|payment|to|for|you))?$/i

function cleanDescription(desc: string): string {
  const upiMatch = desc.match(UPI_REGEX)
  if (upiMatch) {
    let name = upiMatch[1].trim()
    name = name.replace(/\b(mr|mrs|ms|shri|smt|dr)\b/gi, '').trim()
    name = name.replace(/\s+/g, ' ')
    return name
  }
  if (desc.length > 50) return desc.substring(0, 47) + '...'
  return desc
}

export function RecurringInsights({ transactions }: RecurringInsightsProps) {
  const [open, setOpen] = useState(false)

  const groups = useMemo(() => detectRecurringTransactions(transactions), [transactions])
  const expenses = groups.filter(g => g.type === 'debit')
  const monthlyTotal = expenses.reduce((s, g) => s + g.monthlyEstimate, 0)

  return (
    <div className="editorial-card">
      <div className="cursor-pointer select-none flex items-center justify-between mb-2" onClick={() => setOpen(o => !o)}>
        <div className="flex items-center gap-2">
          <ChevronDown className={`expand-chevron size-4 text-muted-foreground/40 ${open ? 'open' : ''}`} aria-hidden="true" />
          <RepeatIcon className="size-3.5 text-[hsl(var(--primary))]" aria-hidden="true" />
          <h3 className="label-xs mb-0">Recurring Payments</h3>
          {expenses.length > 0 && (
            <span className="number-display text-sm text-[hsl(var(--stat-expense))]">
              {formatINR(monthlyTotal)}<span className="text-[10px] font-normal text-muted-foreground not-italic">/mo</span>
            </span>
          )}
        </div>
        {expenses.length === 0 && (
          <span className="text-xs text-muted-foreground/50">None found</span>
        )}
      </div>
      <div className={`expand-grid ${open ? 'open' : ''}`}>
        <div>
          {expenses.length > 0 ? (
            <div className="divide-y divide-border/40 stagger-list pt-2">
              {expenses.map(g => {
                const displayName = cleanDescription(g.displayDescription)
                return (
                  <div key={g.id} className="animate-fade-in-stagger py-2.5">
                    <div className="flex items-center justify-between">
                      <div className="flex min-w-0 flex-1 items-center gap-3">
                        <span className={`size-1.5 shrink-0 rounded-none ${g.confidence === 'high' ? 'bg-green-600' : 'bg-amber-500'}`} />
                        <p className="truncate text-sm text-foreground" title={g.displayDescription}>
                          {displayName}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-3">
                        <span className="number-display text-base text-[hsl(var(--stat-expense))]">
                          {formatINR(g.amount)}
                        </span>
                        <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
                          {FREQ_LABELS[g.frequency]}
                        </span>
                      </div>
                    </div>
                    <div className="mt-1 flex items-center gap-3 pl-4">
                      <span className="text-[10px] text-muted-foreground/50">
                        {g.occurrences}× · Last: {g.lastDate}
                      </span>
                      {g.confidence === 'medium' && (
                        <span className="text-[10px] text-amber-500">Review</span>
                      )}
                    </div>
                  </div>
                )
              })}
              <div className="flex items-center justify-between border-t border-border bg-muted/20 -mx-0 px-0 py-2.5 mt-2">
                <span className="text-xs uppercase tracking-wider text-muted-foreground">Monthly commitment</span>
                <span className="number-display text-lg text-[hsl(var(--stat-expense))]">
                  {formatINR(monthlyTotal)}<span className="text-[10px] font-normal text-muted-foreground not-italic">/mo</span>
                </span>
              </div>
            </div>
          ) : (
            <div className="py-10 text-center">
              <RepeatIcon className="mx-auto mb-3 size-6 text-muted-foreground/20" aria-hidden="true" />
              <p className="text-sm text-muted-foreground">No recurring payments detected</p>
              <p className="mt-1 text-xs text-muted-foreground/40">
                Upload multiple months to detect subscriptions
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
