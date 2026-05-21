import { AlertTriangle, CheckCircle } from 'lucide-react'

export function Terms() {
  return (
    <div className="mx-auto max-w-2xl space-y-5 sm:space-y-6">
      <h2 className="number-display text-3xl tracking-tight">Terms of Use</h2>

      <p className="leading-relaxed text-muted-foreground">
        By using this application, you agree to the following terms.
      </p>

      <div className="space-y-0 divide-y divide-border/40">
        <div className="flex gap-4 py-4">
          <CheckCircle className="mt-0.5 size-5 shrink-0 text-green-600" aria-hidden="true" />
          <div>
            <p className="text-sm font-medium">Use at Your Own Risk</p>
            <p className="mt-0.5 text-sm text-muted-foreground">
              This software is provided "as is" without warranty of any kind. The authors
              are not responsible for any errors, omissions, or financial decisions made
              based on the analysis provided by this tool.
            </p>
          </div>
        </div>

        <div className="flex gap-4 py-4">
          <CheckCircle className="mt-0.5 size-5 shrink-0 text-green-600" aria-hidden="true" />
          <div>
            <p className="text-sm font-medium">No Financial Advice</p>
            <p className="mt-0.5 text-sm text-muted-foreground">
              The insights and analytics provided are for informational purposes only and
              do not constitute financial advice. Consult a qualified financial advisor
              for financial decisions.
            </p>
          </div>
        </div>

        <div className="flex gap-4 py-4">
          <CheckCircle className="mt-0.5 size-5 shrink-0 text-green-600" aria-hidden="true" />
          <div>
            <p className="text-sm font-medium">Data Responsibility</p>
            <p className="mt-0.5 text-sm text-muted-foreground">
              Your data is stored locally in your browser's localStorage. You are solely
              responsible for backing up and securing your data. Clearing browser storage
              will permanently delete all statements.
            </p>
          </div>
        </div>

        <div className="flex gap-4 py-4">
          <AlertTriangle className="mt-0.5 size-5 shrink-0 text-amber-500" aria-hidden="true" />
          <div>
            <p className="text-sm font-medium">Accuracy Disclaimer</p>
            <p className="mt-0.5 text-sm text-muted-foreground">
              Transaction parsing accuracy depends on the format of your bank statement.
              Always verify parsed data against your original statement. The parser may
              not work correctly with all bank formats.
            </p>
          </div>
        </div>

        <div className="flex gap-4 py-4">
          <AlertTriangle className="mt-0.5 size-5 shrink-0 text-amber-500" aria-hidden="true" />
          <div>
            <p className="text-sm font-medium">Open Source License</p>
            <p className="mt-0.5 text-sm text-muted-foreground">
              This project is licensed under the MIT License. You are free to use, modify,
              and distribute the software subject to the terms of that license.
            </p>
          </div>
        </div>

        <div className="flex gap-4 py-4">
          <CheckCircle className="mt-0.5 size-5 shrink-0 text-green-600" aria-hidden="true" />
          <div>
            <p className="text-sm font-medium">Changes to Terms</p>
            <p className="mt-0.5 text-sm text-muted-foreground">
              We reserve the right to update these terms. Continued use of the application
              after changes constitutes acceptance of the new terms.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
