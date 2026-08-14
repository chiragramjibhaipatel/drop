import type { Handle } from 'remix/ui'

import type { Drop, DropPage as DropPageData } from '../../content/drops.ts'
import { Document } from './document.tsx'
import type { ThemeChoice } from './theme.ts'
import { ThemeWidget } from './theme-widget.tsx'

interface DropPageProps {
  drop: DropPageData
  /** Absent at the ends of the log — there is no wrap-around. */
  newer?: Drop
  older?: Drop
  origin: string
  theme: ThemeChoice
}

export function DropPage(handle: Handle<DropPageProps>) {
  return () => {
    const { drop, newer, older, origin, theme } = handle.props

    return (
      <Document
        title={`${drop.title} — Chirag`}
        description={drop.description}
        type="article"
        origin={origin}
        theme={theme}
      >
        {/* Reading progress. Styled only where scroll timelines exist, so
            elsewhere it is an empty div that paints nothing. */}
        <div class="read-progress" aria-hidden="true" />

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

          {newer || older ? (
            <nav class="drop-nav" aria-label="More drops">
              {older ? (
                <a class="drop-nav__link" href={older.href}>
                  <span class="drop-nav__dir">← Older drop</span>
                  <span class="drop-nav__title">{older.title}</span>
                </a>
              ) : (
                <span />
              )}
              {newer ? (
                <a class="drop-nav__link drop-nav__link--newer" href={newer.href}>
                  <span class="drop-nav__dir">Newer drop →</span>
                  <span class="drop-nav__title">{newer.title}</span>
                </a>
              ) : null}
            </nav>
          ) : null}
        </article>

        <ThemeWidget theme={theme} />
      </Document>
    )
  }
}
