import type { Handle, RemixNode } from 'remix/ui'

import { routes } from '../routes.ts'
import { styleSheets } from '../styles.ts'
import { DEFAULT_MODE, DEFAULT_THEME, PALETTES, THEME_STORAGE_KEY } from './theme.ts'

export interface DocumentProps {
  children?: RemixNode
  title: string
  description?: string
}

// Set GA_MEASUREMENT_ID (e.g. G-XXXXXXXXXX) to enable Google Analytics.
// Unset in dev/test, so nothing is tracked there.
const gaId = process.env.GA_MEASUREMENT_ID

// Applies the saved palette before first paint, so a reader who picked Warm
// Paper never sees a frame of Nocturne on the way in. Must stay inline and in
// <head>: an external file is one more round trip before the page can paint.
const themeIds = { dark: PALETTES.dark.map((p) => p.id), light: PALETTES.light.map((p) => p.id) }
const themeScript = `try{var s=JSON.parse(localStorage.getItem(${JSON.stringify(THEME_STORAGE_KEY)}));var m=s.mode==="light"?"light":"dark";var ids=${JSON.stringify(themeIds)}[m];var i=Number.isInteger(s.index)?Math.min(s.index,ids.length-1):0;var d=document.documentElement;d.dataset.mode=m;d.dataset.theme=ids[i];}catch(e){}`

export function Document(handle: Handle<DocumentProps>) {
  return () => {
    const { children, title, description } = handle.props

    return (
      // The server renders the default palette; themeScript below overwrites it
      // from localStorage before the first paint.
      <html lang="en" data-theme={DEFAULT_THEME} data-mode={DEFAULT_MODE}>
        <head>
          <meta charSet="utf-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1" />
          <script innerHTML={themeScript}></script>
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
