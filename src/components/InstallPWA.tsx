import { useState, useEffect, useCallback } from 'react'
import { Download, X } from 'lucide-react'

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

export function InstallPWA() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null)
  const [dismissed, setDismissed] = useState(false)

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault()
      setDeferredPrompt(e as BeforeInstallPromptEvent)
    }
    window.addEventListener('beforeinstallprompt', handler)
    return () => window.removeEventListener('beforeinstallprompt', handler)
  }, [])

  useEffect(() => {
    const handler = () => setDeferredPrompt(null)
    window.addEventListener('appinstalled', handler)
    return () => window.removeEventListener('appinstalled', handler)
  }, [])

  const handleInstall = useCallback(async () => {
    if (!deferredPrompt) return
    deferredPrompt.prompt()
    const { outcome } = await deferredPrompt.userChoice
    if (outcome === 'accepted') setDeferredPrompt(null)
    else setDismissed(true)
  }, [deferredPrompt])

  const handleDismiss = useCallback(() => {
    setDismissed(true)
    setDeferredPrompt(null)
  }, [])

  if (!deferredPrompt || dismissed) return null

  return (
    <div className="fixed bottom-20 left-4 right-4 z-50 mx-auto max-w-md animate-slide-up">
      <div className="flex items-center gap-3 rounded-none border border-border bg-card px-4 py-3 shadow-md">
        <div className="flex size-8 shrink-0 items-center justify-center rounded-none bg-[hsl(var(--primary)/0.1)]">
          <Download className="size-4 text-[hsl(var(--primary))]" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-xs font-medium text-foreground">Install Statement Dashboard</p>
          <p className="text-[10px] text-muted-foreground/60">Add to home screen for offline access</p>
        </div>
        <button onClick={handleInstall}
          className="rounded-none bg-foreground px-3 py-1.5 text-[11px] font-medium text-background transition-opacity hover:opacity-80 shrink-0">
          Install
        </button>
        <button onClick={handleDismiss} className="shrink-0 text-muted-foreground/30 hover:text-muted-foreground">
          <X className="size-3.5" />
        </button>
      </div>
    </div>
  )
}
