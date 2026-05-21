import { useState } from 'react'
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from './ui/table'
import { ChevronDown } from 'lucide-react'
import type { Transaction } from '../types'
import { DEFAULT_CATEGORIES } from '../services/CategoryManager'

interface CategoryTableProps {
  transactions: Transaction[]
  onCategoryChange: (transactionId: string, category: string) => void
}

function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
  }).format(amount)
}

export function CategoryTable({ transactions, onCategoryChange }: CategoryTableProps) {
  const [open, setOpen] = useState(false)
  const [filter, setFilter] = useState<string>('all')
  const [sortBy, setSortBy] = useState<'date' | 'amount'>('date')
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc')

  const filtered = transactions
    .filter(t => filter === 'all' || t.category === filter)
    .filter(t => t.debit > 0)
    .sort((a, b) => {
      const mult = sortDir === 'asc' ? 1 : -1
      if (sortBy === 'date') return a.date.localeCompare(b.date) * mult
      return (a.debit - b.debit) * mult
    })

  const toggleSort = (field: 'date' | 'amount') => {
    if (sortBy === field) setSortDir(d => d === 'asc' ? 'desc' : 'asc')
    else { setSortBy(field); setSortDir('desc') }
  }

  return (
    <div className="editorial-card">
      <div className="cursor-pointer select-none flex items-center justify-between mb-2" onClick={() => setOpen(o => !o)}>
        <div className="flex items-center gap-2">
          <ChevronDown className={`expand-chevron size-4 text-muted-foreground/40 ${open ? 'open' : ''}`} aria-hidden="true" />
          <h3 className="label-xs mb-0">Expenses by Category</h3>
          <span className="text-xs text-muted-foreground/50">
            {filtered.length}
          </span>
        </div>
        {open && (
          <select
            value={filter}
            onClick={(e) => e.stopPropagation()}
            onChange={(e) => setFilter(e.target.value)}
            aria-label="Filter by category"
            className="rounded-none border border-border/60 bg-transparent px-3 py-1.5 text-xs font-medium transition-colors hover:bg-muted focus:outline-none focus-visible:ring-0"
          >
            <option value="all">All Categories</option>
            {DEFAULT_CATEGORIES.map(c => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        )}
      </div>
      <div className={`expand-grid ${open ? 'open' : ''}`}>
        <div>
          <div className="overflow-x-auto">
            <Table className="table-row-hover">
              <TableHeader>
                <TableRow className="border-b border-border">
                  <TableHead className="cursor-pointer px-3 py-2 text-[10px] uppercase tracking-wider font-medium text-muted-foreground" onClick={() => toggleSort('date')}>
                    Date
                  </TableHead>
                  <TableHead className="px-3 py-2 text-[10px] uppercase tracking-wider font-medium text-muted-foreground">Description</TableHead>
                  <TableHead className="cursor-pointer px-3 py-2 text-right text-[10px] uppercase tracking-wider font-medium text-muted-foreground" onClick={() => toggleSort('amount')}>
                    Amount
                  </TableHead>
                  <TableHead className="px-3 py-2 text-[10px] uppercase tracking-wider font-medium text-muted-foreground">Category</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((t, i) => (
                  <TableRow key={t.id} className="border-b border-border/40 animate-fade-in-stagger" style={{ animationDelay: `${i * 30}ms` }}>
                    <TableCell className="px-3 py-2.5 text-xs font-medium">{t.date}</TableCell>
                    <TableCell className="px-3 py-2.5 text-sm max-w-[200px] truncate">{t.description}</TableCell>
                    <TableCell className="px-3 py-2.5 text-right number-display text-base text-[hsl(var(--stat-expense))]">{formatINR(t.debit)}</TableCell>
                    <TableCell className="px-3 py-2.5">
                      <select
                        value={t.category}
                        onChange={(e) => onCategoryChange(t.id, e.target.value)}
                        aria-label={`Category for ${t.description}`}
                        className="rounded-none border border-border/60 bg-transparent px-2 py-1 text-[10px] uppercase tracking-wider transition-colors hover:bg-muted focus:outline-none focus-visible:ring-0"
                      >
                        {DEFAULT_CATEGORIES.map(c => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </select>
                    </TableCell>
                  </TableRow>
                ))}
                {filtered.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={4} className="py-12 text-center text-sm text-muted-foreground">No expenses found</TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </div>
      </div>
    </div>
  )
}
