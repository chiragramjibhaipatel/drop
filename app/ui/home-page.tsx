import type { Handle } from 'remix/ui'

import type { Drop } from '../../content/drops.ts'
import { routes } from '../routes.ts'
import { Document } from './document.tsx'
import { Log } from './log.tsx'
import type { SubscribeResult } from './subscribe.ts'
import { SubscribeForm } from './subscribe-form.tsx'
import type { ThemeChoice } from './theme.ts'
import { ThemeWidget } from './theme-widget.tsx'

interface HomePageProps {
  drops: Drop[]
  tags: string[]
  preview: boolean
  subscribed: SubscribeResult | null
  origin: string
  theme: ThemeChoice
}

const SUBSCRIBE_ACTION = routes.subscribe.href()

// rel="me" is what lets a reader — and a search engine — treat these as the same
// person as the site, rather than links that merely happen to be here.
const PROFILES = [
  { name: 'LinkedIn', href: 'https://www.linkedin.com/in/chirag-ramjibhai-patel/' },
  { name: 'X', href: 'https://x.com/chirag_r__patel' },
]

const TITLE = 'Chirag — Full-stack Shopify development, documenting in public'
const DESCRIPTION =
  'I build Shopify Liquid themes, apps, checkout extensions and Remix storefronts — and publish what production teaches me.'

export function HomePage(handle: Handle<HomePageProps>) {
  return () => {
    const { drops, tags, preview, subscribed, origin, theme } = handle.props
    // The first fold is the latest *published* drop — never a draft, even in dev.
    const latest = drops.find((drop) => !drop.upcoming)

    return (
      <Document title={TITLE} description={DESCRIPTION} origin={origin} theme={theme}>
        <section class="fold-latest">
          {latest ? (
            <div class="latest">
              <div class="kicker">Latest drop</div>
              <h1 class="latest__title">
                <a href={latest.href}>{latest.title}</a>
              </h1>
              <div class="latest__meta">
                <span>{latest.kind}</span>
                <span>{latest.written}</span>
                <span>{latest.readingTime}</span>
              </div>
              <div class="hero__actions">
                <a class="btn btn--primary" href={latest.href}>
                  Read it
                </a>
              </div>
            </div>
          ) : (
            <div class="latest">
              <div class="kicker">Latest drop</div>
              <h1 class="latest__title">Nothing published yet — the first drop is on its way.</h1>
            </div>
          )}

          {/* rmx-document opts out of client-side navigation. Without it the
              runtime intercepts even a same-page hash link, reloads the frame
              (which resets <html>'s data-theme) and scrolls to the top instead
              of to the anchor. See @remix-run/ui runtime/navigation.js. */}
          <a class="scroll-cue" href="#the-log" rmx-document>
            All drops <span aria-hidden="true">↓</span>
          </a>
        </section>

        <section class="section rule-top fold-log" id="the-log">
          <div class="section-head">
            <h2 class="h2">The log</h2>
            <span>tutorials, notes and one-minute builds — from real work, client left out</span>
          </div>
          <Log drops={drops} tags={tags} preview={preview} />

          <a class="scroll-cue scroll-cue--log" href="#subscribe" rmx-document>
            Subscribe <span aria-hidden="true">↓</span>
          </a>
        </section>

        <footer class="footer" id="subscribe">
          <div class="split">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <h2>Working on something Shopify-shaped?</h2>
              <p>
                Shoot me anything at{' '}
                <a class="mail-link" href="mailto:chirag@adrop.in">
                  chirag@adrop.in
                </a>
                .
              </p>
            </div>
            <SubscribeForm action={SUBSCRIBE_ACTION} initial={subscribed} />
          </div>
        </footer>

        <section class="split hero fold-hero" id="about">
          <div class="hero__stack">
            <div class="kicker">Shopify · Remix · Full-stack</div>
            <h2 class="hero__title">Full-stack Shopify development, documenting in public.</h2>
            <p>
              I'm Chirag. I build Shopify Liquid themes, apps, checkout extensions and Remix
              storefronts — and publish what production teaches me as tutorials, one-minute videos
              and working notes.
            </p>
            <ul class="elsewhere">
              {PROFILES.map((profile) => (
                <li key={profile.href}>
                  <a class="elsewhere__link" href={profile.href} rel="me noopener" target="_blank">
                    {profile.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <img
            class="portrait"
            src="/portrait.jpg"
            width="800"
            height="800"
            alt="Chirag"
            loading="lazy"
          />
        </section>

        <ThemeWidget theme={theme} />
      </Document>
    )
  }
}
