import type { Handle, RemixNode } from 'remix/ui'

import { routes } from '../routes.ts'
import { styleSheets } from '../styles.ts'
import type { ThemeChoice } from './theme.ts'

export interface DocumentProps {
  children?: RemixNode
  title: string
  description?: string
  /** Read from the reader's cookie, so first paint is already their palette. */
  theme: ThemeChoice
}

// Set GA_MEASUREMENT_ID (e.g. G-XXXXXXXXXX) to enable Google Analytics.
// Unset in dev/test, so nothing is tracked there.
const gaId = process.env.GA_MEASUREMENT_ID

export function Document(handle: Handle<DocumentProps>) {
  return () => {
    const { children, title, description, theme } = handle.props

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
