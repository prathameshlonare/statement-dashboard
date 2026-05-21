import { useState } from 'react'
import type { Transaction } from '../types'
import { DEFAULT_CATEGORIES } from '../services/CategoryManager'

function fi(v: number) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 2 }).format(v)
}

interface Props {
  transaction: Transaction
  onCategoryChange?: (id: string, cat: string) => void
}

function fd(s: string) { const [d, m, y] = s.split('/'); return `${d}/${m}/${y.slice(2)}` }

export function TransactionCard({ transaction: t, onCategoryChange }: Props) {
  const [open, setOpen] = useState(false)

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="txn-card flex w-full items-center gap-3 rounded-none border border-border/40 bg-card px-4 py-3 text-left transition-all hover:border-border/60 active:scale-[0.985]"
      >
        <span className="shrink-0 text-xs tabular-nums text-muted-foreground">{fd(t.date)}</span>
        <span className="min-w-0 flex-1 truncate text-sm text-foreground">{t.description}</span>
        <span className={`shrink-0 text-right number-display text-base ${
          t.debit > 0 ? 'text-[hsl(var(--stat-expense))]' : 'text-[hsl(var(--stat-income))]'
        }`}>
          {t.debit > 0 ? fi(t.debit) : fi(t.credit)}
        </span>
        {t.channel && <span className="shrink-0 rounded-none bg-muted/40 px-2 py-0.5 text-[9px] uppercase tracking-wider font-medium text-muted-foreground">{t.channel}</span>}
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-background/80" onClick={() => setOpen(false)} style={{ overscrollBehavior: 'contain' }}>
          <div className="animate-sheet-up w-full max-w-lg rounded-none border border-border bg-card px-5 pb-24 pt-4 shadow-lg" onClick={e => e.stopPropagation()}>
            <div className="mx-auto mb-5 h-0.5 w-10 bg-border" />
            <div className="space-y-4">
              <div>
                <p className="label-xs mb-1">Description</p>
                <p className="text-sm leading-relaxed">{t.description}</p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div><p className="label-xs mb-1">Date</p><p className="text-sm">{t.date}</p></div>
                <div><p className="label-xs mb-1">Balance</p><p className="number-display text-lg">{fi(t.balance)}</p></div>
                {t.debit > 0 && <div><p className="label-xs mb-1">Debit</p><p className="number-display text-lg text-[hsl(var(--stat-expense))]">{fi(t.debit)}</p></div>}
                {t.credit > 0 && <div><p className="label-xs mb-1">Credit</p><p className="number-display text-lg text-[hsl(var(--stat-income))]">{fi(t.credit)}</p></div>}
                <div><p className="label-xs mb-1">Reference</p><p className="font-mono text-xs text-muted-foreground">{t.referenceNo || '\u2014'}</p></div>
                <div><p className="label-xs mb-1">Channel</p><p className="font-mono text-xs text-muted-foreground">{t.channel || '\u2014'}</p></div>
              </div>
              {onCategoryChange && (
                <div>
                  <p className="label-xs mb-1">Category</p>
                  <select value={t.category} onChange={e => onCategoryChange(t.id, e.target.value)}
                    className="w-full rounded-none border border-border/60 bg-transparent px-3 py-2 text-xs uppercase tracking-wider transition-colors hover:bg-muted focus:outline-none focus-visible:ring-1 focus-visible:ring-foreground">
                    {DEFAULT_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  )
}
