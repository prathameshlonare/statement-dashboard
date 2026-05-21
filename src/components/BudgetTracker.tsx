import { useState, useRef, useEffect } from 'react'
import { ChevronDown, Plus, Target, X } from 'lucide-react'
import { useBudget } from '../hooks/useBudget'

function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount)
}

interface BudgetTrackerProps {
  period: string
  spentByCategory: Map<string, number>
}

export function BudgetTracker({ period, spentByCategory }: BudgetTrackerProps) {
  const { budget, setCategoryBudget, removeCategoryBudget, getBudgetStatus, defaultCategories } = useBudget(period)
  const [open, setOpen] = useState(false)
  const [showAddForm, setShowAddForm] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState('')
  const [amountInput, setAmountInput] = useState('')
  const amountRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (showAddForm) amountRef.current?.focus()
  }, [showAddForm])

  const uncategorized = defaultCategories.filter(c => c !== 'Transfers' && !budget[c])

  const handleAdd = () => {
    const amount = parseFloat(amountInput.replace(/,/g, ''))
    if (selectedCategory && !isNaN(amount) && amount > 0) {
      setCategoryBudget(selectedCategory, amount)
      setShowAddForm(false)
      setSelectedCategory('')
      setAmountInput('')
    }
  }

  const handleAmountKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleAdd()
    if (e.key === 'Escape') { setShowAddForm(false); setSelectedCategory(''); setAmountInput('') }
  }

  const statusColors: Record<string, string> = {
    'on-track': 'bg-green-600', 'warning': 'bg-amber-500', 'exceeded': 'bg-red-600', 'none': 'bg-muted-foreground/20',
  }
  const statusTextColors: Record<string, string> = {
    'on-track': 'text-green-600', 'warning': 'text-amber-500', 'exceeded': 'text-red-600', 'none': 'text-muted-foreground',
  }

  const categoriesToShow = defaultCategories.filter(c => c !== 'Transfers')

  return (
    <div className="editorial-card">
      <div className="cursor-pointer select-none flex items-center justify-between mb-2" onClick={() => setOpen(o => !o)}>
        <div className="flex items-center gap-2">
          <ChevronDown className={`expand-chevron size-4 text-muted-foreground/40 ${open ? 'open' : ''}`} aria-hidden="true" />
          <Target className="size-3.5 text-[hsl(var(--primary))]" aria-hidden="true" />
          <h3 className="label-xs mb-0">Budget Tracker</h3>
        </div>
        {Object.keys(budget).length > 0 && (
          <span className="text-xs text-muted-foreground/50">{Object.keys(budget).length} categories</span>
        )}
      </div>
      <div className={`expand-grid ${open ? 'open' : ''}`}>
        <div>
          {showAddForm ? (
            <div className="flex items-center gap-2 py-2.5 border-b border-border/30">
              <select value={selectedCategory} onChange={e => setSelectedCategory(e.target.value)}
                className="flex-1 rounded-none border border-border bg-transparent px-2 py-1.5 text-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-foreground">
                <option value="">Select category</option>
                {uncategorized.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
              <input ref={amountRef} type="text" value={amountInput} onChange={e => setAmountInput(e.target.value)}
                onKeyDown={handleAmountKeyDown} placeholder="Amount" autoFocus
                className="w-24 rounded-none border border-border bg-transparent px-2 py-1.5 text-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-foreground" />
              <button onClick={handleAdd} disabled={!selectedCategory || !amountInput}
                className="rounded-none bg-foreground px-3 py-1.5 text-xs font-medium text-background transition-opacity hover:opacity-80 disabled:opacity-30 disabled:pointer-events-none">
                Add
              </button>
              <button onClick={() => { setShowAddForm(false); setSelectedCategory(''); setAmountInput('') }} className="text-muted-foreground/40 hover:text-muted-foreground">
                <X className="size-3.5" />
              </button>
            </div>
          ) : uncategorized.length > 0 && (
            <button onClick={() => setShowAddForm(true)}
              className="flex w-full items-center gap-2 py-2.5 border-b border-border/30 text-xs text-muted-foreground/50 hover:text-foreground transition-colors">
              <Plus className="size-3" />
              Add budget
            </button>
          )}
          {categoriesToShow.map(category => {
            const spent = spentByCategory.get(category) || 0
            const { status, pct, remaining } = getBudgetStatus(category, spent)
            const limit = budget[category]
            return (
              <div key={category} className="py-2.5 border-b border-border/30 last:border-b-0">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-sm text-foreground">{category}</span>
                  {limit ? (
                    <div className="flex items-center gap-2">
                      <span className={`text-xs font-bold ${statusTextColors[status]}`}>{Math.round(pct)}%</span>
                      <button onClick={() => {
                        setSelectedCategory(category)
                        setAmountInput(String(limit))
                        setShowAddForm(true)
                      }} className="text-xs text-muted-foreground hover:text-foreground">{formatINR(limit)}</button>
                      <button onClick={() => removeCategoryBudget(category)} className="text-muted-foreground/30 hover:text-destructive"><X className="size-3" /></button>
                    </div>
                  ) : (
                    <span className="text-xs text-muted-foreground/30">No budget set</span>
                  )}
                </div>
                {limit && (
                  <>
                    <div className="h-1 bg-muted/30 rounded-none overflow-hidden">
                      <div className={`h-full ${statusColors[status]} transition-all duration-300`} style={{ width: `${Math.min(pct, 100)}%` }} />
                    </div>
                    <div className="flex justify-between mt-1">
                      <span className="text-[10px] text-muted-foreground/50">{formatINR(spent)} spent</span>
                      <span className={`text-[10px] ${status === 'exceeded' ? 'text-red-600' : 'text-muted-foreground/50'}`}>
                        {remaining >= 0 ? `${formatINR(remaining)} left` : `${formatINR(Math.abs(remaining))} over`}
                      </span>
                    </div>
                  </>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
