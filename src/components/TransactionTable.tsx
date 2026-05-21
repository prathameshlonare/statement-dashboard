import { useState, useMemo } from 'react'
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from './ui/table'
import { Input } from './ui/input'
import { Search, ChevronDown } from 'lucide-react'
import type { Transaction } from '../types'
import { TransactionCard } from './TransactionCard'

interface TransactionTableProps {
  transactions: Transaction[]
  defaultOpen?: boolean
}

function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
  }).format(amount)
}

function formatDate(dateStr: string): string {
  const [d, m, y] = dateStr.split('/')
  return `${d}/${m}/${y}`
}

type SortField = 'srNo' | 'date' | 'description' | 'referenceNo' | 'debit' | 'credit' | 'balance' | 'channel'

export function TransactionTable({ transactions, defaultOpen = false }: TransactionTableProps) {
  const [open, setOpen] = useState(defaultOpen)
  const [search, setSearch] = useState('')
  const [sortBy, setSortBy] = useState<SortField>('date')
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc')
  const [page, setPage] = useState(0)
  const perPage = 20

  const filtered = useMemo(() => {
    const q = search.toLowerCase()
    return transactions.filter(t =>
      t.description.toLowerCase().includes(q) ||
      t.channel.toLowerCase().includes(q) ||
      t.date.includes(q)
    ).sort((a, b) => {
      const mult = sortDir === 'asc' ? 1 : -1
      if (sortBy === 'srNo') return (a.srNo - b.srNo) * mult
      if (sortBy === 'debit') return a.debit - b.debit
      if (sortBy === 'credit') return a.credit - b.credit
      if (sortBy === 'balance') return a.balance - b.balance
      if (sortBy === 'date') return a.date.localeCompare(b.date) * mult
      if (sortBy === 'description') return a.description.localeCompare(b.description) * mult
      if (sortBy === 'referenceNo') return a.referenceNo.localeCompare(b.referenceNo) * mult
      return a.channel.localeCompare(b.channel) * mult
    })
  }, [transactions, search, sortBy, sortDir])

  const totalPages = Math.ceil(filtered.length / perPage)
  const pageData = filtered.slice(page * perPage, (page + 1) * perPage)

  const toggleSort = (field: SortField) => {
    if (sortBy === field) setSortDir(d => d === 'asc' ? 'desc' : 'asc')
    else { setSortBy(field); setSortDir('asc') }
  }

  return (
    <div className="editorial-card">
      <div className="cursor-pointer select-none flex items-center justify-between mb-2" onClick={() => setOpen(o => !o)}>
        <div className="flex items-center gap-2">
          <ChevronDown className={`expand-chevron size-4 text-muted-foreground/40 ${open ? 'open' : ''}`} aria-hidden="true" />
          <h3 className="label-xs mb-0">All Transactions</h3>
          <span className="text-xs text-muted-foreground/50">
            {filtered.length}
          </span>
        </div>
        {open && (
          <div className="relative">
            <Search className="absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground/40" aria-hidden="true" />
            <label htmlFor="txn-search" className="sr-only">Search transactions</label>
            <Input
              id="txn-search"
              placeholder="Search…"
              value={search}
              onClick={(e) => e.stopPropagation()}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => { setSearch(e.target.value); setPage(0) }}
              className="max-w-[200px] pl-8 text-sm rounded-none h-8 border-border/60 focus-visible:ring-0 focus-visible:border-foreground"
            />
          </div>
        )}
      </div>
      <div className={`expand-grid ${open ? 'open' : ''}`}>
        <div>
          <div className="overflow-x-auto hidden lg:block">
            <Table className="table-row-hover table-sorted">
              <TableHeader>
                <TableRow className="border-b border-border">
                  <TableHead className="cursor-pointer px-3 py-2 text-[10px] uppercase tracking-wider font-medium text-muted-foreground" onClick={() => toggleSort('srNo')}>
                    #
                  </TableHead>
                  <TableHead className="cursor-pointer px-3 py-2 text-[10px] uppercase tracking-wider font-medium text-muted-foreground" onClick={() => toggleSort('date')}>
                    Date
                  </TableHead>
                  <TableHead className="cursor-pointer px-3 py-2 text-[10px] uppercase tracking-wider font-medium text-muted-foreground" onClick={() => toggleSort('description')}>
                    Description
                  </TableHead>
                  <TableHead className="cursor-pointer px-3 py-2 text-[10px] uppercase tracking-wider font-medium text-muted-foreground" onClick={() => toggleSort('referenceNo')}>
                    Ref
                  </TableHead>
                  <TableHead className="cursor-pointer px-3 py-2 text-right text-[10px] uppercase tracking-wider font-medium text-muted-foreground" onClick={() => toggleSort('debit')}>
                    Debit
                  </TableHead>
                  <TableHead className="cursor-pointer px-3 py-2 text-right text-[10px] uppercase tracking-wider font-medium text-muted-foreground" onClick={() => toggleSort('credit')}>
                    Credit
                  </TableHead>
                  <TableHead className="cursor-pointer px-3 py-2 text-right text-[10px] uppercase tracking-wider font-medium text-muted-foreground" onClick={() => toggleSort('balance')}>
                    Balance
                  </TableHead>
                  <TableHead className="cursor-pointer px-3 py-2 text-[10px] uppercase tracking-wider font-medium text-muted-foreground" onClick={() => toggleSort('channel')}>
                    Channel
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {pageData.map(t => (
                  <TableRow key={t.id} className="border-b border-border/40">
                    <TableCell className="px-3 py-2.5 text-xs text-muted-foreground">{t.srNo}</TableCell>
                    <TableCell className="px-3 py-2.5 text-xs font-medium">{formatDate(t.date)}</TableCell>
                    <TableCell className="px-3 py-2.5 text-sm max-w-[240px] truncate">{t.description}</TableCell>
                    <TableCell className="px-3 py-2.5 font-mono text-xs text-muted-foreground">{t.referenceNo || '—'}</TableCell>
                    <TableCell className="px-3 py-2.5 text-right text-sm font-medium text-[hsl(var(--stat-expense))]">{t.debit > 0 ? formatINR(t.debit) : '—'}</TableCell>
                    <TableCell className="px-3 py-2.5 text-right text-sm font-medium text-[hsl(var(--stat-income))]">{t.credit > 0 ? formatINR(t.credit) : '—'}</TableCell>
                    <TableCell className="px-3 py-2.5 text-right text-sm">{formatINR(t.balance)}</TableCell>
                    <TableCell className="px-3 py-2.5">
                      <span className="text-xs text-muted-foreground">
                        {t.channel}
                      </span>
                    </TableCell>
                  </TableRow>
                ))}
                {pageData.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={8} className="py-12 text-center text-sm text-muted-foreground">No transactions found</TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>

          <div className="block lg:hidden">
            {pageData.length > 0 ? (
              <div className="space-y-1.5 pt-2 stagger-list">
                {pageData.map(t => (
                  <div className="animate-fade-in-stagger">
                    <TransactionCard key={t.id} transaction={t} />
                  </div>
                ))}
              </div>
            ) : (
              <p className="py-8 text-center text-sm text-muted-foreground">No transactions found</p>
            )}
            {totalPages > 1 && (
              <div className="border-t border-border px-0 py-3 flex items-center justify-between">
                <span className="text-xs text-muted-foreground">Page {page + 1} of {totalPages}</span>
                <div className="flex gap-1.5">
                  <button onClick={() => setPage(p => Math.max(0, p - 1))} disabled={page === 0}
                    className="rounded-none border border-border/60 bg-transparent px-3 py-1.5 text-xs font-medium transition-all hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-0">Prev</button>
                  <button onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))} disabled={page >= totalPages - 1}
                    className="rounded-none border border-border/60 bg-transparent px-3 py-1.5 text-xs font-medium transition-all hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-0">Next</button>
                </div>
              </div>
            )}
          </div>

          {totalPages > 1 && (
            <div className="hidden lg:flex items-center justify-between border-t border-border px-0 py-3">
              <span className="text-xs text-muted-foreground">
                Page {page + 1} of {totalPages} · {filtered.length} total
              </span>
              <div className="flex gap-1.5">
                <button
                  onClick={() => setPage(p => Math.max(0, p - 1))}
                  disabled={page === 0}
                  className="rounded-none border border-border/60 bg-transparent px-3 py-1.5 text-xs font-medium transition-all hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-0"
                >
                  Prev
                </button>
                <button
                  onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))}
                  disabled={page >= totalPages - 1}
                  className="rounded-none border border-border/60 bg-transparent px-3 py-1.5 text-xs font-medium transition-all hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-0"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
