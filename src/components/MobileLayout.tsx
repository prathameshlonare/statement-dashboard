import type { TabId } from './BottomNav'

interface MobileLayoutProps {
  activeTab: TabId
  dashboard: React.ReactNode
  transactions: React.ReactNode
  insights: React.ReactNode
  more: React.ReactNode
}

const ORDER: TabId[] = ['dashboard', 'transactions', 'insights', 'more']

export function MobileLayout({ activeTab, dashboard, transactions, insights, more }: MobileLayoutProps) {
  const panels: Record<TabId, React.ReactNode> = { dashboard, transactions, insights, more }

  return (
    <div className="relative min-h-[calc(100vh-56px)] overflow-hidden lg:ml-16 lg:min-h-screen">
      <div className="panel-scroll absolute inset-0">
        {ORDER.map(tab => (
          <div
            key={tab}
            className={`tab-panel ${tab === activeTab ? 'active' : ''}`}
            aria-hidden={tab !== activeTab}
          >
            <div className="mx-auto max-w-7xl px-4 pb-24 pt-6 lg:pb-12">
              {panels[tab]}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
