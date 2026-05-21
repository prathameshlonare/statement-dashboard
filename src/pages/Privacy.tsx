import { Shield, Lock, Eye, Server, Database, Wifi } from 'lucide-react'

export function Privacy() {
  return (
    <div className="mx-auto max-w-2xl space-y-5 sm:space-y-6">
      <h2 className="number-display text-3xl tracking-tight">Privacy Policy</h2>

      <p className="leading-relaxed text-muted-foreground">
        This application is designed with a strict privacy-first approach. The following
        outlines how your data is handled.
      </p>

      <div className="space-y-0 divide-y divide-border/40">
        <div className="flex gap-4 py-4">
          <Lock className="mt-0.5 size-5 shrink-0 text-green-600" aria-hidden="true" />
          <div>
            <p className="text-sm font-medium">No Data Collection</p>
            <p className="mt-0.5 text-sm text-muted-foreground">
              We do not collect, store, transmit, or process any of your personal or financial
              data. There are no analytics, tracking scripts, or telemetry of any kind.
            </p>
          </div>
        </div>

        <div className="flex gap-4 py-4">
          <Wifi className="mt-0.5 size-5 shrink-0 text-amber-500" aria-hidden="true" />
          <div>
            <p className="text-sm font-medium">No Network Requests</p>
            <p className="mt-0.5 text-sm text-muted-foreground">
              PDF parsing, OCR, transaction analysis — everything runs locally in your browser.
              No data is ever sent over the network. Once the app is loaded, it works fully offline.
            </p>
          </div>
        </div>

        <div className="flex gap-4 py-4">
          <Database className="mt-0.5 size-5 shrink-0 text-blue-500" aria-hidden="true" />
          <div>
            <p className="text-sm font-medium">Local Storage Only</p>
            <p className="mt-0.5 text-sm text-muted-foreground">
              All parsed data is stored exclusively in your browser's localStorage. Clearing
              your browser data will remove all statements. Use the Clear Data button in the
              app to delete everything at any time.
            </p>
          </div>
        </div>

        <div className="flex gap-4 py-4">
          <Server className="mt-0.5 size-5 shrink-0 text-purple-500" aria-hidden="true" />
          <div>
            <p className="text-sm font-medium">No Backend</p>
            <p className="mt-0.5 text-sm text-muted-foreground">
              This application has no backend server, no database, and no API endpoints. It is
              a static web application that runs entirely in your browser.
            </p>
          </div>
        </div>

        <div className="flex gap-4 py-4">
          <Eye className="mt-0.5 size-5 shrink-0 text-red-500" aria-hidden="true" />
          <div>
            <p className="text-sm font-medium">Third-Party Access</p>
            <p className="mt-0.5 text-sm text-muted-foreground">
              No third-party services, CDNs, or external APIs have access to your data. The
              only external resources loaded are font files from Google Fonts and the PDF.js
              worker (both loaded at initial page visit, no data transmitted).
            </p>
          </div>
        </div>

        <div className="flex gap-4 py-4">
          <Shield className="mt-0.5 size-5 shrink-0 text-green-600" aria-hidden="true" />
          <div>
            <p className="text-sm font-medium">Your Control</p>
            <p className="mt-0.5 text-sm text-muted-foreground">
              You have full control over your data. Upload, view, categorize, export, or delete
              your statements at any time. No account creation or sign-in is required.
            </p>
          </div>
        </div>
      </div>

      <p className="text-xs text-muted-foreground/40">
        Last updated: May 2026
      </p>
    </div>
  )
}
