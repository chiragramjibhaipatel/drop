import type { Handle, RemixNode } from 'remix/ui'

import { routes } from '../routes.ts'
import { styleSheets } from '../styles.ts'
import type { ThemeChoice } from './theme.ts'

export interface DocumentProps {
  children?: RemixNode
  title: string
  description?: string
  /** Open Graph type — 'article' on a drop, 'website' everywhere else. */
  type?: 'website' | 'article'
  /**
   * Where this page is being served from, taken from the request. Card images
   * must be absolute or most crawlers drop them, and reading it per-request
   * means no environment variable to forget on a new host.
   */
  origin?: string
  noIndex?: boolean
  /** Read from the reader's cookie, so first paint is already their palette. */
  theme: ThemeChoice
}

const SITE_NAME = 'Shopify Developer — developing in public'

// Cards only. There is deliberately no og:url and no rel=canonical here: which
// domain owns a drop is still open (issue #16), and og:url is read as a
// canonical hint. Everything below describes the page without claiming to be
// its home, so it stays correct whichever way that lands.
const CARD_IMAGE = '/portrait.jpg'

// Set GA_MEASUREMENT_ID (e.g. G-XXXXXXXXXX) to enable Google Analytics.
// Unset in dev/test, so nothing is tracked there.
const gaId = process.env.GA_MEASUREMENT_ID

export function Document(handle: Handle<DocumentProps>) {
  return () => {
    const { children, title, description, type = 'website', origin, noIndex, theme } = handle.props
    const cardImage = origin ? new URL(CARD_IMAGE, origin).href : CARD_IMAGE

    return (
      // Server-rendered from the cookie. The runtime re-applies these attributes
      // on every navigation, so they must already be right — anything set from
      // the client afterwards is overwritten on the next page.
      <html lang="en" data-theme={theme.id} data-mode={theme.mode}>
        <head>
          <meta charSet="utf-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1" />
          <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
          {styleSheets.map((href) => (
            <link key={href} rel="stylesheet" href={href} />
          ))}
          <title>{title}</title>
          {description ? <meta name="description" content={description} /> : null}
          <meta name="author" content="Chirag Ramjibhai Patel" />
          {noIndex ? <meta name="robots" content="noindex, follow" /> : null}

          <meta property="og:type" content={type} />
          <meta property="og:site_name" content={SITE_NAME} />
          <meta property="og:title" content={title} />
          {description ? <meta property="og:description" content={description} /> : null}
          <meta property="og:image" content={cardImage} />

          <meta name="twitter:card" content="summary_large_image" />
          <meta name="twitter:title" content={title} />
          {description ? <meta name="twitter:description" content={description} /> : null}
          <meta name="twitter:image" content={cardImage} />
          {gaId ? <script async src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`}></script> : null}
          {gaId ? <script src="/ga.js"></script> : null}
        </head>
        <body>
          <div class="page">
            <p class="wip">
              <span class="wip__tag">Work in progress</span>
              This site is being built in public — expect rough edges, missing screenshots and
              drops that change under you.
            </p>
            {children}
          </div>
          <script type="module" src={routes.assets.href({ path: 'app/assets/entry.ts' })}></script>
        </body>
      </html>
    )
  }
}
