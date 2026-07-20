import type { Handle } from 'remix/ui'

import type { Drop } from '../../content/drops.ts'
import { Bench } from './bench.tsx'
import { Document } from './document.tsx'
import { Log } from './log.tsx'
import { ThemeWidget } from './theme-widget.tsx'

interface HomePageProps {
  drops: Drop[]
  tags: string[]
}

const TITLE = 'Chirag — Full-stack Shopify development, documented in public'
const DESCRIPTION =
  'I build Shopify apps, checkout extensions and Remix storefronts — and publish what production teaches me.'

export function HomePage(handle: Handle<HomePageProps>) {
  return () => {
    const { drops, tags } = handle.props
    const latest = drops[0]

    return (
      <Document title={TITLE} description={DESCRIPTION}>
        <section class="section--tight">
          <div class="kicker">On the bench right now</div>
          <Bench />
        </section>

        <section class="section">
          <div class="section-head">
            <h2 class="h2">The log</h2>
            <span>tutorials, notes and one-minute builds — from real work, client left out</span>
          </div>
          <Log drops={drops} tags={tags} />
        </section>

        <header class="split hero rule-top">
          <div class="hero__stack">
            <div class="kicker">Shopify · Remix · Full-stack</div>
            <h1>Full-stack Shopify development, documented in public.</h1>
            <p>
              I'm Chirag. I build Shopify apps, checkout extensions and Remix storefronts — and
              publish what production teaches me as tutorials, one-minute videos and working notes.
            </p>
            <div class="hero__actions">
              {latest ? (
                <a class="btn btn--primary" href={latest.href}>
                  Read the latest tutorial
                </a>
              ) : null}
              <a class="btn btn--ghost" href="#the-log">
                Watch a 60-second build →
              </a>
            </div>
          </div>
          <div class="placeholder" style={{ height: '380px' }}>
            <span>portrait — dark background works best</span>
          </div>
        </header>

        <footer class="footer rule-top">
          <div class="split">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <h2>Working on something Shopify-shaped?</h2>
              <p>
                Collaborations, teaching, or a second pair of eyes before app review —{' '}
                <a class="mail-link" href="mailto:hello@chirag.dev">
                  hello@chirag.dev
                </a>
                .
              </p>
            </div>
            {/* Not wired to beehiiv yet — the field is deliberately inert. */}
            <form class="subscribe" method="get" action="#">
              <label for="email">New tutorials, monthly</label>
              <div class="subscribe__row">
                <input id="email" name="email" type="email" placeholder="you@example.com" />
                <button type="submit">Subscribe</button>
              </div>
            </form>
          </div>
        </footer>

        <ThemeWidget />
      </Document>
    )
  }
}
