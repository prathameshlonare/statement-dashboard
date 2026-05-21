import { useEffect, useRef, useState } from 'react'
import { TrendingUp, TrendingDown, Wallet, ArrowUpRight, ArrowDownRight } from 'lucide-react'

interface StatsCardsProps {
  totalIncome: number
  totalExpenses: number
  netBalance: number
  count: number
}

function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount)
}

function useCountUp(target: number, duration = 900) {
  const [value, setValue] = useState(0)
  const startTime = useRef<number | null>(null)
  const rafRef = useRef<number | null>(null)

  useEffect(() => {
    startTime.current = null
    const step = (timestamp: number) => {
      if (!startTime.current) startTime.current = timestamp
      const progress = Math.min((timestamp - startTime.current) / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 4)
      setValue(eased * target)
      if (progress < 1) rafRef.current = requestAnimationFrame(step)
    }
    rafRef.current = requestAnimationFrame(step)
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
    }
  }, [target, duration])

  return value
}

interface StatCardProps {
  title: string
  value: number
  formatted: string
  icon: React.ReactNode
  accent: 'income' | 'expense' | 'neutral'
  delay: number
  wide?: boolean
}

function StatCard({ title, value, formatted, icon, accent, delay, wide }: StatCardProps) {
  const animated = useCountUp(value)

  const statColors: Record<string, string> = {
    income: 'text-[hsl(var(--stat-income))]',
    expense: 'text-[hsl(var(--stat-expense))]',
    neutral: 'text-[hsl(var(--stat-neutral))]',
  }

  return (
    <div
      className={`editorial-card !border-b-0 opacity-0-init animate-slide-up ${wide ? 'col-span-2' : ''}`}
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-2 min-w-0">
          <p className="label-xs">{title}</p>
          <div className={`number-display text-2xl sm:text-3xl lg:text-4xl tracking-tight ${statColors[accent]}`}>
            {title === 'Transactions'
              ? Math.round(animated).toLocaleString()
              : formatted}
          </div>
        </div>
        <div className="shimmer flex size-9 shrink-0 items-center justify-center rounded-none bg-muted/40 text-muted-foreground">
          {icon}
        </div>
      </div>
    </div>
  )
}

export function StatsCards({ totalIncome, totalExpenses, netBalance, count }: StatsCardsProps) {
  return (
    <div className="grid grid-cols-2 gap-x-6 gap-y-0 lg:grid-cols-4">
      <StatCard
        title="Income"
        value={totalIncome}
        formatted={formatINR(totalIncome)}
        icon={<TrendingUp className="size-4" aria-hidden="true" />}
        accent="income"
        delay={0}
        wide
      />
      <StatCard
        title="Expenses"
        value={totalExpenses}
        formatted={formatINR(totalExpenses)}
        icon={<TrendingDown className="size-4" aria-hidden="true" />}
        accent="expense"
        delay={80}
        wide
      />
      <StatCard
        title="Net Balance"
        value={netBalance}
        formatted={(netBalance >= 0 ? '+' : '') + formatINR(netBalance)}
        icon={netBalance >= 0 ? <ArrowUpRight className="size-4" aria-hidden="true" /> : <ArrowDownRight className="size-4" aria-hidden="true" />}
        accent={netBalance >= 0 ? 'income' : 'expense'}
        delay={160}
      />
      <StatCard
        title="Transactions"
        value={count}
        formatted={count.toLocaleString()}
        icon={<Wallet className="size-4" aria-hidden="true" />}
        accent="neutral"
        delay={240}
      />
    </div>
  )
}
