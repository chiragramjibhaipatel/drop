import type { Handle, RemixNode } from 'remix/ui'

import { routes } from '../routes.ts'
import { DEFAULT_MODE, DEFAULT_THEME } from './theme.ts'

export interface DocumentProps {
  children?: RemixNode
  title: string
  description?: string
}

// Set GA_MEASUREMENT_ID (e.g. G-XXXXXXXXXX) to enable Google Analytics.
// Unset in dev/test, so nothing is tracked there.
const gaId = process.env.GA_MEASUREMENT_ID

export function Document(handle: Handle<DocumentProps>) {
  return () => {
    const { children, title, description } = handle.props

    return (
      // The saved theme is applied by the widget on hydration. Server-rendering
      // the default means a first paint in Nocturne dark for readers who chose
      // otherwise — see the note in theme.ts.
      <html lang="en" data-theme={DEFAULT_THEME} data-mode={DEFAULT_MODE}>
        <head>
          <meta charSet="utf-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1" />
          <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
          <link rel="stylesheet" href="/styles/site.css" />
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
