import { useState, useEffect, useRef } from 'react'
import { LayoutDashboard, List, Sparkles, Ellipsis } from 'lucide-react'

export type TabId = 'dashboard' | 'transactions' | 'insights' | 'more'

interface BottomNavProps {
  active: TabId
  onTab: (tab: TabId) => void
}

const TABS: { id: TabId; label: string; icon: React.ReactNode }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="size-4.5" aria-hidden="true" /> },
  { id: 'transactions', label: 'Transactions', icon: <List className="size-4.5" aria-hidden="true" /> },
  { id: 'insights', label: 'Insights', icon: <Sparkles className="size-4.5" aria-hidden="true" /> },
  { id: 'more', label: 'More', icon: <Ellipsis className="size-4.5" aria-hidden="true" /> },
]

export function BottomNav({ active, onTab }: BottomNavProps) {
  const [prevTab, setPrevTab] = useState<TabId>(active)
  const [bouncingIdx, setBouncingIdx] = useState<number | null>(null)

  useEffect(() => {
    if (active !== prevTab) {
      const idx = TABS.findIndex(t => t.id === active)
      setBouncingIdx(idx)
      setPrevTab(active)
      const timer = setTimeout(() => setBouncingIdx(null), 400)
      return () => clearTimeout(timer)
    }
  }, [active, prevTab])

  return (
    <>
      <nav className="bottom-nav fixed inset-x-0 bottom-0 z-40 flex items-center justify-around border-t border-border bg-background/95 backdrop-blur-md lg:hidden">
        {TABS.map((t, i) => {
          const a = t.id === active
          const bounce = bouncingIdx === i
          return (
            <button
              key={t.id}
              onClick={() => onTab(t.id)}
              className={`relative z-10 flex flex-1 flex-col items-center justify-center gap-1 py-2 text-[9px] uppercase tracking-wider font-medium transition-colors focus-visible:outline-none ${
                a ? 'text-foreground' : 'text-muted-foreground/40'
              }`}
            >
              <span className={bounce ? 'nav-icon-bounce' : ''}>{t.icon}</span>
              <span>{t.label}</span>
              {a && <span className="nav-pill" />}
            </button>
          )
        })}
      </nav>

      <nav className="sidebar-rail fixed left-0 top-0 z-40 hidden h-full flex-col items-center gap-2 border-r border-border bg-background/95 backdrop-blur-md pt-6 lg:flex">
        {TABS.map((t, i) => {
          const a = t.id === active
          const bounce = bouncingIdx === i
          return (
            <button
              key={t.id}
              onClick={() => onTab(t.id)}
              title={t.label}
              className={`relative flex size-10 items-center justify-center transition-all focus-visible:outline-none ${
                a
                  ? 'text-foreground'
                  : 'text-muted-foreground/30 hover:text-muted-foreground'
              }`}
            >
              <span className={bounce ? 'nav-icon-bounce' : ''}>{t.icon}</span>
              {a && <span className="absolute -right-px top-1/2 -translate-y-1/2 w-0.5 h-4 bg-foreground" />}
            </button>
          )
        })}
      </nav>
    </>
  )
}
