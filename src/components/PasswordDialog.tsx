import { useState } from 'react'
import { Lock, X, AlertCircle } from 'lucide-react'

interface PasswordDialogProps {
  incorrect: boolean
  onSubmit: (password: string) => void
  onCancel: () => void
}

export function PasswordDialog({ incorrect, onSubmit, onCancel }: PasswordDialogProps) {
  const [password, setPassword] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (password.trim()) onSubmit(password)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-md animate-scale-in rounded-none border border-border/60 bg-card p-6 shadow-lg">
        <div className="mb-5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex size-8 items-center justify-center rounded-none bg-[hsl(var(--primary)/0.1)]">
              <Lock className="size-4 text-[hsl(var(--primary))]" aria-hidden="true" />
            </div>
            <h2 className="text-sm font-bold uppercase tracking-wider">Password Required</h2>
          </div>
          <button
            onClick={onCancel}
            className="rounded-none p-1.5 text-muted-foreground/40 transition-colors hover:text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-foreground"
            aria-label="Close"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>

        <p className="mb-5 text-sm text-muted-foreground">
          This PDF is password-protected. Enter the password to decrypt and analyze it.
        </p>

        {incorrect && (
          <div className="mb-4 flex items-center gap-2.5 rounded-none border border-destructive/20 bg-destructive/5 p-3 text-sm text-destructive">
            <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
            <span>Incorrect password. Please try again.</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <label htmlFor="pdf-password" className="sr-only">PDF password</label>
          <input
            id="pdf-password"
            name="pdf-password"
            type="password"
            autoComplete="off"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter PDF password"
            autoFocus
            className="mb-5 w-full rounded-none border border-border/60 bg-transparent px-4 py-2.5 text-sm ring-offset-background placeholder:text-muted-foreground transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-foreground focus-visible:border-border/80"
          />
          <div className="flex justify-end gap-2.5">
            <button
              type="button"
              onClick={onCancel}
              className="rounded-none border border-border/60 bg-transparent px-4 py-2.5 text-sm font-medium transition-all hover:bg-muted focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-foreground"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!password.trim()}
              className="rounded-none bg-foreground px-4 py-2.5 text-sm font-medium text-background shadow-sm transition-all hover:opacity-90 active:scale-[0.98] disabled:opacity-50 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-foreground"
            >
              Unlock
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
