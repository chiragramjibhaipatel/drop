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

export const router = createRouter<AppContext>({
  middleware: [
    // `no-cache` still serves 304s off the ETag — it only stops the browser
    // guessing that an unversioned site.css is fresh, which it does for minutes
    // after every edit.
    staticFiles('./public', { index: false, cacheControl: 'no-cache' }),
    render(),
  ],
})

router.map(routes, controller)
