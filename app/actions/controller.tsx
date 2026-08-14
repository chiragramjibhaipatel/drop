import * as fs from 'node:fs/promises'
import * as path from 'node:path'

import { createRedirectResponse } from 'remix/response/redirect'
import { createController } from 'remix/router'

import {
  collectTags,
  DRAFTS_VISIBLE,
  findNeighbours,
  getDraftPreview,
  getDrop,
  getTeaser,
  listDrops,
  publishedOnly,
} from '../../content/drops.ts'
import { assetServer } from '../assets.ts'
import { subscribeEmail } from '../newsletter.ts'
import { routes } from '../routes.ts'
import { DropPage } from '../ui/drop-page.tsx'
import { HomePage } from '../ui/home-page.tsx'
import { NotFoundPage } from '../ui/not-found-page.tsx'
import { UpcomingPage } from '../ui/upcoming-page.tsx'
import { BUILDS_FIELD, parseBuilds, parseSubscribeResult } from '../ui/subscribe.ts'
import { readThemeCookie } from '../ui/theme.ts'

const SHOT_TYPES: Record<string, string> = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
}

export default createController(routes, {
  actions: {
    async assets({ request }) {
      return (await assetServer.fetch(request)) ?? new Response('Not Found', { status: 404 })
    },

    async home(context) {
      // The log always lists unpublished drops as "upcoming"; only dev links them.
      const drops = await listDrops()
      return context.render(
        <HomePage
          drops={drops}
          tags={collectTags(drops)}
          preview={DRAFTS_VISIBLE}
          subscribed={parseSubscribeResult(context.url.searchParams.get('subscribed'))}
          origin={context.url.origin}
          theme={readThemeCookie(context.request.headers.get('Cookie'))}
        />,
      )
    },

    async subscribe({ request }) {
      const form = await request.formData().catch(() => null)
      const email = form?.get('email')
      // A missing or non-string field falls through as '', which subscribeEmail
      // already answers 'invalid' — no need to pre-judge it here.
      const result = await subscribeEmail(
        typeof email === 'string' ? email.trim() : '',
        parseBuilds(form?.get(BUILDS_FIELD)),
      )

      // The hydrated form fetches with this Accept header and swaps the
      // result in place — no navigation (app/ui/subscribe-form.tsx).
      if (request.headers.get('Accept')?.includes('application/json')) {
        return Response.json({ result })
      }

      // No-JS fallback, redirect-after-post: a refresh can't resubmit, and the
      // fragment drops the reader back on the footer, where the message renders.
      return createRedirectResponse(
        `${routes.home.href(null, { subscribed: result })}#subscribe`,
        303,
      )
    },

    async drop(context) {
      const theme = readThemeCookie(context.request.headers.get('Cookie'))
      const origin = context.url.origin
      const slug = context.params.slug
      const published = publishedOnly(await listDrops())

      const article = (await getDrop(slug)) ?? (await getDraftPreview(slug))
      if (article) {
        const { newer, older } = findNeighbours(published, article.slug)
        return context.render(
          <DropPage drop={article} newer={newer} older={older} origin={origin} theme={theme} />,
        )
      }

      const teaser = await getTeaser(slug)
      if (teaser) {
        return context.render(
          <UpcomingPage drop={teaser} latest={published[0]} origin={origin} theme={theme} />,
        )
      }

      return context.render(<NotFoundPage origin={origin} theme={theme} />, {
        status: 404,
      })
    },

    async shot({ params }) {
      // Both params are allowlisted, never escaped downstream. A path segment
      // arrives URL-decoded, so without this a filename like
      // `<image href=x onerror=…>.png` would reach the filesystem and be echoed
      // into the placeholder SVG below — which browsers execute as script when
      // the URL is opened directly.
      const type = SHOT_TYPES[path.extname(params.file).toLowerCase()]
      if (!type || !/^[a-z0-9-]+$/.test(params.slug) || !/^[a-z0-9._-]+$/i.test(params.file)) {
        return new Response('Not Found', { status: 404 })
      }

      try {
        const file = await fs.readFile(path.join(process.cwd(), 'drops', params.slug, params.file))
        return new Response(new Uint8Array(file), {
          headers: { 'Content-Type': type },
        })
      } catch {
        // Shots are captured by hand, so a drop is often written before its
        // images exist. Show the gap instead of a broken-image icon.
        return placeholder(params.file)
      }
    },
  },
})

function placeholder(name: string): Response {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="960" height="540" viewBox="0 0 960 540">
  <defs>
    <pattern id="s" width="28" height="28" patternTransform="rotate(-45)" patternUnits="userSpaceOnUse">
      <rect width="28" height="28" fill="#232532"/>
      <rect width="14" height="28" fill="#1c1e2b"/>
    </pattern>
  </defs>
  <rect width="960" height="540" fill="url(#s)"/>
  <rect x="300" y="252" width="360" height="36" rx="6" fill="#232532"/>
  <text x="480" y="276" text-anchor="middle" font-family="ui-monospace, Menlo, monospace" font-size="14" fill="#75798c">${name} — not captured yet</text>
</svg>`

  return new Response(svg, {
    headers: {
      'Content-Type': 'image/svg+xml',
      'Cache-Control': 'no-store',
      // Belt and braces: even if a filename ever slips past the allowlist, this
      // response can load nothing and run nothing.
      'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'",
    },
  })
}
