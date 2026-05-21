import { useState } from 'react'
import { ChevronDown, AlertTriangle, TrendingUp, Lightbulb, Target, X } from 'lucide-react'
import type { Insight } from '../types'

interface InsightsFeedProps {
  insights: Insight[]
  onDismiss: (id: string) => void
}

const ICONS: Record<string, React.ReactNode> = {
  spike: <TrendingUp className="size-3.5 text-red-600" aria-hidden="true" />,
  trend: <TrendingUp className="size-3.5 text-green-600" aria-hidden="true" />,
  anomaly: <AlertTriangle className="size-3.5 text-amber-500" aria-hidden="true" />,
  milestone: <Target className="size-3.5 text-[hsl(var(--primary))]" aria-hidden="true" />,
  recommendation: <Lightbulb className="size-3.5 text-amber-500" aria-hidden="true" />,
}

const SEVERITY_BORDER: Record<string, string> = {
  alert: 'border-l-red-600', warning: 'border-l-amber-500', info: 'border-l-[hsl(var(--primary))]',
}

export function InsightsFeed({ insights, onDismiss }: InsightsFeedProps) {
  const [open, setOpen] = useState(false)
  const activeInsights = insights.filter(i => !i.dismissed)

  return (
    <div className="editorial-card">
      <div className="cursor-pointer select-none flex items-center justify-between mb-2" onClick={() => setOpen(o => !o)}>
        <div className="flex items-center gap-2">
          <ChevronDown className={`expand-chevron size-4 text-muted-foreground/40 ${open ? 'open' : ''}`} aria-hidden="true" />
          <Lightbulb className="size-3.5 text-amber-500" aria-hidden="true" />
          <h3 className="label-xs mb-0">Insights</h3>
          {activeInsights.length > 0 && (
            <span className="rounded-none bg-amber-500/10 px-2 py-0.5 text-xs font-bold text-amber-600">{activeInsights.length}</span>
          )}
        </div>
      </div>
      <div className={`expand-grid ${open ? 'open' : ''}`}>
        <div>
          {activeInsights.length > 0 ? (
            <div className="space-y-2 pt-2 stagger-list">
              {activeInsights.map((insight, i) => (
                <div
                  key={insight.id}
                  className={`animate-fade-in-stagger border-l-2 ${SEVERITY_BORDER[insight.severity] || 'border-l-muted'} pl-3 py-2 pr-8 relative`}
                  style={{ animationDelay: `${i * 40}ms` }}
                >
                  <button onClick={() => onDismiss(insight.id)}
                    className="absolute right-0 top-2 text-muted-foreground/30 hover:text-muted-foreground" aria-label="Dismiss insight">
                    <X className="size-3" />
                  </button>
                  <div className="flex items-start gap-2">
                    {ICONS[insight.type] || ICONS.info}
                    <div>
                      <p className="text-sm font-medium text-foreground">{insight.title}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{insight.body}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-8 text-center">
              <Lightbulb className="mx-auto mb-2 size-6 text-muted-foreground/20" aria-hidden="true" />
              <p className="text-sm text-muted-foreground">No insights yet</p>
              <p className="mt-1 text-xs text-muted-foreground/40">Upload more statements or set budgets to generate insights</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
