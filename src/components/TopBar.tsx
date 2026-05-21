import { Button } from './ui/button'
import { Upload, FileText, ChevronDown, Check, Trash2 } from 'lucide-react'

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

const formatPeriod = (p: string) => {
  const [year, month] = p.split('-')
  return `${MONTHS[parseInt(month, 10) - 1]} ${year}`
}

interface TopBarProps {
  period: string
  periods: string[]
  onUpload: (file: File) => void
  onExport: () => void
  onSwitchPeriod: (period: string) => void
  onClearAll: () => void
  loading: boolean
}

export function TopBar({ period, periods, onUpload, onExport, onSwitchPeriod, onClearAll, loading }: TopBarProps) {
  const handleUpload = () => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = '.pdf,.csv'
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0]
      if (file) onUpload(file)
    }
    input.click()
  }

  return (
    <header className="border-b border-border bg-background">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-3">
            <div className="flex size-7 items-center justify-center logo-spin cursor-pointer">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 2L2 7L12 12L22 7L12 2Z" fill="currentColor" fillOpacity="0.15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M2 17L12 22L22 17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M2 12L12 17L22 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <h1 className="text-sm font-bold tracking-tight uppercase">Statement</h1>
          </div>
          {period && (
            <div className="flex items-center gap-3">
              <div className="h-4 w-px bg-border" />
              {periods.length > 1 ? (
                <div className="relative group">
                  <button className="flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none">
                    <span className="serif italic text-foreground">{formatPeriod(period)}</span>
                    <ChevronDown className="size-3 text-muted-foreground/50 transition-transform group-hover:rotate-180" aria-hidden="true" />
                  </button>
                  <div className="absolute left-0 top-full mt-2 min-w-[180px] rounded-none border border-border bg-card shadow-md opacity-0 transition-all group-hover:opacity-100 group-hover:pointer-events-auto pointer-events-none z-50">
                    <div className="py-1">
                      {periods.map(p => (
                        <button
                          key={p}
                          onClick={() => onSwitchPeriod(p)}
                          className={`flex w-full items-center justify-between px-4 py-2.5 text-sm transition-colors hover:bg-muted ${
                            p === period
                              ? 'bg-muted font-medium'
                              : ''
                          }`}
                        >
                          {formatPeriod(p)}
                          {p === period && <Check className="size-3.5" aria-hidden="true" />}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <span className="serif italic text-foreground text-sm">{formatPeriod(period)}</span>
              )}
            </div>
          )}
        </div>
        <div className="hidden lg:flex items-center gap-3">
          <Button variant="outline" size="sm" onClick={handleUpload} disabled={loading} className="gap-2 btn-press rounded-none text-xs uppercase tracking-wider font-medium h-8">
            <Upload className="size-3.5" aria-hidden="true" />
            {loading ? 'Parsing…' : 'Upload'}
          </Button>
          {period && (
            <>
              <Button size="sm" onClick={onExport} className="gap-2 btn-press rounded-none text-xs uppercase tracking-wider font-medium h-8 bg-foreground text-background hover:bg-foreground/90">
                <FileText className="size-3.5" aria-hidden="true" />
                Export
              </Button>
              <button
                onClick={onClearAll}
                className="inline-flex size-8 items-center justify-center text-muted-foreground/40 transition-colors hover:text-destructive trash-wiggle focus-visible:outline-none"
                aria-label="Clear all data"
              >
                <Trash2 className="size-4" aria-hidden="true" />
              </button>
            </>
          )}
        </div>
        <div className="flex lg:hidden items-center">
          <button onClick={handleUpload} disabled={loading}
            className="flex size-8 items-center justify-center text-muted-foreground/40 transition-colors hover:text-foreground focus-visible:outline-none"
            aria-label="Upload PDF">
            <Upload className="size-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </header>
  )
}
