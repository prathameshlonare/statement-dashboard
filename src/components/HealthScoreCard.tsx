import { TrendingUp, TrendingDown, Minus } from 'lucide-react'
import type { HealthScore } from '../types'

function getScoreColor(score: number): string {
  if (score >= 80) return 'text-green-600'
  if (score >= 60) return 'text-amber-500'
  if (score >= 40) return 'text-orange-500'
  return 'text-red-600'
}

function getScoreLabel(score: number): string {
  if (score >= 80) return 'Excellent'
  if (score >= 60) return 'Good'
  if (score >= 40) return 'Fair'
  return 'Needs Work'
}

function getBarColor(score: number): string {
  if (score >= 80) return 'bg-green-600'
  if (score >= 60) return 'bg-amber-500'
  if (score >= 40) return 'bg-orange-500'
  return 'bg-red-600'
}

const BREAKDOWN_LABELS: Record<string, string> = {
  savingsRate: 'Savings Rate', spendingConsistency: 'Spending Consistency',
  budgetAdherence: 'Budget Adherence', recurringLoad: 'Recurring Load', categoryDiversity: 'Category Diversity',
}

export function HealthScoreCard({ score }: { score: HealthScore }) {
  const TrendIcon = score.trend === 'up' ? TrendingUp : score.trend === 'down' ? TrendingDown : Minus
  const trendColor = score.trend === 'up' ? 'text-green-600' : score.trend === 'down' ? 'text-red-600' : 'text-muted-foreground'

  return (
    <div className="editorial-card">
      <div className="flex items-start gap-6">
        <div className="shrink-0">
          <div className={`number-display text-5xl ${getScoreColor(score.score)}`}>{score.score}</div>
          <div className="flex items-center gap-1 mt-1">
            <TrendIcon className={`size-3 ${trendColor}`} aria-hidden="true" />
            <span className={`text-xs font-bold uppercase tracking-wider ${trendColor}`}>{getScoreLabel(score.score)}</span>
          </div>
        </div>
        <div className="flex-1 space-y-2">
          {Object.entries(score.breakdown).map(([key, value]) => (
            <div key={key} className="flex items-center gap-3">
              <span className="text-[10px] uppercase tracking-wider text-muted-foreground w-32 shrink-0">{BREAKDOWN_LABELS[key]}</span>
              <div className="flex-1 h-1.5 bg-muted/30 rounded-none overflow-hidden">
                <div className={`h-full ${getBarColor(value)} transition-all duration-500`} style={{ width: `${value}%` }} />
              </div>
              <span className="text-xs font-mono w-8 text-right">{value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
