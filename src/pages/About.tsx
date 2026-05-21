import { RepeatIcon, TrendingUp, BarChart3, Shield } from 'lucide-react'

export function About() {
  return (
    <div className="mx-auto max-w-2xl space-y-5 sm:space-y-6">
      <h2 className="number-display text-3xl tracking-tight">About Statement Dashboard</h2>

      <p className="leading-relaxed text-muted-foreground">
        A privacy-first, fully offline tool that turns your bank statement PDFs into
        actionable spending insights. No data ever leaves your device.
      </p>

      <div className="space-y-0 divide-y divide-border/40">
        <div className="flex gap-4 py-4">
          <BarChart3 className="mt-0.5 size-5 shrink-0 text-[hsl(var(--primary))]" aria-hidden="true" />
          <div>
            <p className="text-sm font-medium">Smart Parsing</p>
            <p className="mt-0.5 text-sm text-muted-foreground">
              Extracts transactions from PDF bank statements automatically. Handles password-protected
              PDFs and falls back to OCR for scanned statements.
            </p>
          </div>
        </div>

        <div className="flex gap-4 py-4">
          <TrendingUp className="mt-0.5 size-5 shrink-0 text-[hsl(var(--primary))]" aria-hidden="true" />
          <div>
            <p className="text-sm font-medium">Spending Insights</p>
            <p className="mt-0.5 text-sm text-muted-foreground">
              Visual charts, category breakdowns, and daily spending patterns. Tag transactions
              to categories and track where your money goes.
            </p>
          </div>
        </div>

        <div className="flex gap-4 py-4">
          <RepeatIcon className="mt-0.5 size-5 shrink-0 text-[hsl(var(--primary))]" aria-hidden="true" />
          <div>
            <p className="text-sm font-medium">Recurring Detection</p>
            <p className="mt-0.5 text-sm text-muted-foreground">
              Automatically identifies subscriptions, EMIs, and regular payments across your
              statements. See your total monthly commitment at a glance.
            </p>
          </div>
        </div>

        <div className="flex gap-4 py-4">
          <Shield className="mt-0.5 size-5 shrink-0 text-[hsl(var(--primary))]" aria-hidden="true" />
          <div>
            <p className="text-sm font-medium">100% Private</p>
            <p className="mt-0.5 text-sm text-muted-foreground">
              Built with privacy as the core requirement. Your financial data is processed in
              your browser and stored only in localStorage. No servers, no accounts, no tracking.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
