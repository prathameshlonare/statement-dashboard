import { UploadArea } from './UploadArea'
import { Lock, Sparkles } from 'lucide-react'

interface EmptyStateProps {
  onUpload: (file: File) => void
  onLoadDemo: () => void
  loading: boolean
}

export function EmptyState({ onUpload, onLoadDemo, loading }: EmptyStateProps) {
  return (
    <div className="flex min-h-[70vh] items-center justify-center p-6">
      <div className="max-w-lg text-left">
        <p className="label-xs mb-3">Bank Statement Analyzer</p>
        <h2 className="number-display text-4xl sm:text-5xl tracking-tight mb-4">
          Your finances,<br />
          <span className="italic text-muted-foreground">decoded.</span>
        </h2>
        <p className="text-sm leading-relaxed text-muted-foreground mb-6 max-w-md">
          Upload your monthly bank statement (PDF or CSV) to unlock spending insights,
          category breakdowns, and visual analytics.
        </p>

        <div className="flex items-center gap-2 text-xs text-muted-foreground/60 mb-8">
          <Lock className="size-3.5 shrink-0 text-green-600" aria-hidden="true" />
          <span>100% offline · your data never leaves this device</span>
        </div>

        <div className="section-rule my-6" />

        <div className="mb-6">
          <UploadArea onUpload={onUpload} loading={loading} />
        </div>

        <div className="flex items-center gap-3 text-xs text-muted-foreground/40">
          <span className="h-px flex-1 bg-border" />
          <span className="uppercase tracking-wider text-[10px]">or</span>
          <span className="h-px flex-1 bg-border" />
        </div>

        <div className="mt-4 flex justify-center">
          <button
            onClick={onLoadDemo}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-none border border-border bg-transparent px-5 py-2.5 text-sm font-medium text-muted-foreground transition-all hover:border-foreground/30 hover:text-foreground active:scale-[0.98] disabled:opacity-40 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-foreground btn-press"
          >
            <Sparkles className="size-3.5 text-amber-500" aria-hidden="true" />
            Load Demo Data
          </button>
        </div>
      </div>
    </div>
  )
}
