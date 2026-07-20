import type { Handle } from 'remix/ui'

import type { DropPage as DropPageData } from '../../content/drops.ts'
import { Document } from './document.tsx'
import { ThemeWidget } from './theme-widget.tsx'

interface DropPageProps {
  drop: DropPageData
}

export function DropPage(handle: Handle<DropPageProps>) {
  return () => {
    const { drop } = handle.props

    return (
      <Document title={`${drop.title} — Chirag`}>
        <article class="article">
          <a class="btn btn--ghost" href="/" style={{ paddingLeft: 0, marginBottom: '24px' }}>
            ← the log
          </a>

          <h1>{drop.title}</h1>

          <div class="article__meta">
            <span>Drop {String(drop.number).padStart(3, '0')}</span>
            <span>·</span>
            <span>{drop.readingTime}</span>
            {drop.written ? (
              <>
                <span>·</span>
                <span>{drop.written}</span>
              </>
            ) : null}
            {drop.shopifyApiVersion ? (
              <>
                <span>·</span>
                <span>Shopify API {drop.shopifyApiVersion}</span>
              </>
            ) : null}
            {drop.status !== 'published' ? (
              <>
                <span>·</span>
                <span style={{ color: 'var(--accent-hi)' }}>{drop.status}</span>
              </>
            ) : null}
          </div>

          {/* Markdown rendered by content/markdown.ts, highlighted by Shiki. */}
          <div class="prose" innerHTML={drop.html} />

          {drop.verifiedAgainst ? (
            <p style={{ marginTop: '48px', fontSize: '12px', color: 'var(--soft)' }}>
              Verified against {drop.verifiedAgainst}.
            </p>
          ) : null}
        </article>

        <ThemeWidget />
      </Document>
    )
  }
}
