import { useState, useEffect, memo } from 'react'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts'
import { TrendingUp } from 'lucide-react'

const COLORS = [
  'hsl(220 80% 42%)',
  'hsl(160 60% 35%)',
  'hsl(35 80% 48%)',
  'hsl(200 60% 50%)',
  'hsl(280 50% 48%)',
  'hsl(158 60% 42%)',
  'hsl(0 0% 45%)',
]

interface DailySpending {
  date: string
  amount: number
}

interface CategoryItem {
  category: string
  total: number
  count: number
  percentage: number
}

interface ChartsProps {
  dailySpending: DailySpending[]
  categoryBreakdown: CategoryItem[]
}

interface TooltipProps {
  active?: boolean
  payload?: Array<{ value: number; name?: string }>
  label?: string
}

const CustomTooltip = memo(({ active, payload, label }: TooltipProps) => {
  if (active && payload && payload.length) {
    return (
      <div className="rounded-none border border-border bg-card px-3 py-2.5 shadow-md">
        <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</p>
        <p className="number-display text-lg text-foreground">
          {new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            minimumFractionDigits: 0,
          }).format(payload[0].value)}
        </p>
      </div>
    )
  }
  return null
})

const PieTooltip = memo(({ active, payload }: TooltipProps) => {
  if (active && payload && payload.length) {
    return (
      <div className="rounded-none border border-border bg-card px-3 py-2.5 shadow-md">
        <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{payload[0].name}</p>
        <p className="number-display text-lg text-foreground">
          {new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            minimumFractionDigits: 0,
          }).format(payload[0].value)}
        </p>
      </div>
    )
  }
  return null
})

export function Charts({ dailySpending, categoryBreakdown }: ChartsProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null)
  const [isMobile, setIsMobile] = useState(false)

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)')
    setIsMobile(mq.matches)
    const handler = (e: MediaQueryListEvent) => setIsMobile(e.matches)
    mq.addEventListener('change', handler)
    return () => mq.removeEventListener('change', handler)
  }, [])

  return (
    <div className="grid grid-cols-1 gap-0 lg:grid-cols-2">
      <div className="editorial-card">
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp className="size-3.5 text-[hsl(var(--primary))]" aria-hidden="true" />
          <h3 className="label-xs mb-0">Daily Spending</h3>
        </div>
        {dailySpending.length > 0 ? (
          <div className="h-[220px] md:h-[280px] animate-fade-in [&_.recharts-wrapper]:!outline-none [&_.recharts-wrapper]:!ring-0 [&_.recharts-surface]:!outline-none [&_.recharts-surface]:!ring-0">
            <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={dailySpending}
                  onMouseLeave={() => setActiveIndex(null)}
                >
                <CartesianGrid
                  strokeDasharray="0"
                  stroke="hsl(var(--border))"
                  strokeOpacity={0.6}
                  vertical={false}
                />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))', fontFamily: 'Satoshi' }}
                  tickLine={false}
                  axisLine={{ stroke: 'hsl(var(--border))' }}
                  tickFormatter={(val: string) => val.substring(0, 5)}
                />
                <YAxis
                  tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))', fontFamily: 'Satoshi' }}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(val: number) =>
                    val >= 1000 ? `₹${(val / 1000).toFixed(0)}k` : `₹${val}`
                  }
                />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: 'hsl(var(--muted) / 0.3)' }} />
                <Bar
                  dataKey="amount"
                  fill="hsl(var(--chart-1))"
                  radius={[0, 0, 0, 0]}
                  onMouseEnter={(_, index) => setActiveIndex(index)}
                  style={{ cursor: 'pointer' }}
                >
                  {dailySpending.map((_, index) => (
                    <Cell
                      key={index}
                      fill={activeIndex === index ? 'hsl(220 80% 50%)' : 'hsl(var(--chart-1))'}
                      style={{
                        transition: 'fill 0.15s ease',
                      }}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <p className="py-12 text-center text-sm text-muted-foreground">No expense data</p>
        )}
      </div>
      <div className="editorial-card">
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp className="size-3.5 text-[hsl(var(--primary))]" aria-hidden="true" />
          <h3 className="label-xs mb-0">Expense by Category</h3>
        </div>
        {categoryBreakdown.length > 0 ? (
          <div className="h-[280px] md:h-[280px] animate-fade-in [&_.recharts-wrapper]:!outline-none [&_.recharts-wrapper]:!ring-0 [&_.recharts-surface]:!outline-none [&_.recharts-surface]:!ring-0">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryBreakdown.map(c => ({ name: c.category, value: c.total }))}
                  cx="50%"
                  cy="50%"
                  innerRadius={isMobile ? 40 : 55}
                  outerRadius={isMobile ? 65 : 85}
                  dataKey="value"
                  onMouseEnter={(_, index) => setActiveIndex(index)}
                  onMouseLeave={() => setActiveIndex(null)}
                  style={{ cursor: 'pointer' }}
                  strokeWidth={0}
                >
                  {categoryBreakdown.map((_, idx) => (
                    <Cell
                      key={idx}
                      fill={COLORS[idx % COLORS.length]}
                      opacity={activeIndex === null || activeIndex === idx ? 1 : 0.35}
                      style={{ transition: 'opacity 0.15s ease' }}
                    />
                  ))}
                </Pie>
                <Tooltip content={<PieTooltip />} />
                <Legend
                  iconType="square"
                  iconSize={6}
                  wrapperStyle={{ fontSize: '11px', fontFamily: 'Satoshi' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <p className="py-12 text-center text-sm text-muted-foreground">No expense data</p>
        )}
      </div>
    </div>
  )
}
