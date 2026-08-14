import type { Handle } from 'remix/ui'

import type { Drop, DropTeaser } from '../../content/drops.ts'
import { routes } from '../routes.ts'
import { Document } from './document.tsx'
import { SubscribeForm } from './subscribe-form.tsx'
import type { ThemeChoice } from './theme.ts'
import { ThemeWidget } from './theme-widget.tsx'

interface UpcomingPageProps {
  drop: DropTeaser
  latest?: Drop
  origin: string
  theme: ThemeChoice
}

const STATUS_LABEL: Record<string, string> = {
  draft: 'In progress',
  ready: 'Written — publishing soon',
}

export function UpcomingPage(handle: Handle<UpcomingPageProps>) {
  return () => {
    const { drop, latest, origin, theme } = handle.props

    return (
      <Document
        title={`${drop.title} — Chirag`}
        description={drop.description}
        type="article"
        origin={origin}
        noIndex
        theme={theme}
      >
        <article class="article">
          <a class="btn btn--ghost" href="/" style={{ paddingLeft: 0, marginBottom: '24px' }}>
            ← the log
          </a>

          <h1>{drop.title}</h1>

          <div class="article__meta">
            <span>Drop {String(drop.number).padStart(3, '0')}</span>
            <span>·</span>
            <span class="upcoming__status">{STATUS_LABEL[drop.status] ?? 'In progress'}</span>
            {drop.tags.length ? (
              <>
                <span>·</span>
                <span>{drop.tags.join(', ')}</span>
              </>
            ) : null}
          </div>

          {drop.teaserHtml ? (
            <div class="prose" innerHTML={drop.teaserHtml} />
          ) : (
            <p class="upcoming__bare">
              This one is still being written. There is nothing to read yet — the log will say when
              it lands.
            </p>
          )}

          {drop.covers.length ? (
            <section class="covers">
              <h2 class="covers__title">What it covers</h2>
              <ul class="covers__list">
                {drop.covers.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>
          ) : null}

          <div class="upcoming__subscribe">
            <p class="upcoming__prompt">Want this when it ships?</p>
            <SubscribeForm action={routes.subscribe.href()} initial={null} />
          </div>

          {latest ? (
            <nav class="drop-nav" aria-label="More drops">
              <a class="drop-nav__link" href={latest.href}>
                <span class="drop-nav__dir">← Read the latest drop</span>
                <span class="drop-nav__title">{latest.title}</span>
              </a>
            </nav>
          ) : null}
        </article>

        <ThemeWidget theme={theme} />
      </Document>
    )
  }
}
