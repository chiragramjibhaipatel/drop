import { createRouter, type MiddlewareContext } from 'remix/router'
import { staticFiles } from 'remix/middleware/static'

import controller from './actions/controller.tsx'
import { render } from './middleware/render.tsx'
import { routes } from './routes.ts'

type AppContext = MiddlewareContext<[ReturnType<typeof render>]>

declare module 'remix/router' {
  interface RouterTypes {
    context: AppContext
  }
}

// Every navigation re-renders the document, which re-declares the stylesheet
// links — so whatever the browser is told about caching, it acts on five times
// a page. Under `no-cache` that was five conditional GETs per navigation:
// 304s, ~0 bytes, but a full round trip each.
//
// Stylesheet URLs carry a content hash (app/styles.ts), so in production they
// can be cached outright — a change to any sheet changes every URL. Dev keeps
// revalidating, because the hash is computed at startup and an edit made while
// the server is running would otherwise never be seen.
const isProduction = process.env.NODE_ENV === 'production'
const isStyles = (path: string) => path.startsWith('styles/')

export const router = createRouter<AppContext>({
  middleware: [
    staticFiles('./public', {
      index: false,
      filter: isStyles,
      cacheControl: isProduction ? 'public, max-age=31536000, immutable' : 'no-cache',
    }),
    // Everything else is unversioned — the favicon, ga.js — so it must keep
    // revalidating.
    staticFiles('./public', {
      index: false,
      filter: (path) => !isStyles(path),
      cacheControl: 'no-cache',
    }),
    render(),
  ],
})

router.map(routes, controller)
