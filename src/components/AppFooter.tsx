export type InfoPage = 'about' | 'privacy' | 'terms' | null

interface AppFooterProps {
  onNavigate: (page: InfoPage) => void
  hideOnMobile?: boolean
}

export function AppFooter({ onNavigate, hideOnMobile }: AppFooterProps) {
  return (
    <div className={`border-t border-border bg-background ${hideOnMobile ? 'hidden lg:block' : ''}`}>
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-3">
        <p className="text-[10px] uppercase tracking-wider text-muted-foreground/40">
          Statement Dashboard · 100% offline
        </p>
        <div className="flex items-center gap-5">
          {(['about', 'privacy', 'terms'] as const).map(page => (
            <button
              key={page}
              onClick={() => onNavigate(page)}
              className="text-[10px] uppercase tracking-wider text-muted-foreground/40 transition-colors hover:text-muted-foreground"
            >
              {page}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
