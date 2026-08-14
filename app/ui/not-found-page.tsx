import type { Handle } from 'remix/ui'

import { Document } from './document.tsx'
import type { ThemeChoice } from './theme.ts'

export function NotFoundPage(handle: Handle<{ origin: string; theme: ThemeChoice }>) {
  return () => (
    <Document title="Not found — Chirag" origin={handle.props.origin} theme={handle.props.theme}>
      <section class="section" style={{ paddingTop: '96px', paddingBottom: '96px' }}>
        <div class="kicker">404</div>
        <h2 class="h2">Nothing filed under this yet.</h2>
        <p style={{ color: 'var(--muted)', marginTop: '12px' }}>
          <a class="mail-link" href="/">
            Back to the log
          </a>
        </p>
      </section>
    </Document>
  )
}
