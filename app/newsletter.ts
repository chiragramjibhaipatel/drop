// The footer form POSTs to us and we relay the email to beehiiv server-side,
// so the API key never reaches the browser and the reader never leaves the
// page for a beehiiv-hosted form.
//
// Configured via two secrets (beehiiv dashboard → Settings → API):
//   BEEHIIV_API_KEY        — an API key for the publication
//   BEEHIIV_PUBLICATION_ID — the `pub_…` id

import { BUILDS_FIELD, type Builds, type SubscribeResult } from './ui/subscribe.ts'

// beehiiv is a third party on the reader's critical path: without a deadline a
// hung upstream holds the connection, the request frame and the parsed form for
// undici's 300s default. Deliberately not chained to `request.signal` — if the
// reader closes the tab mid-submit we still want the subscription to land.
const BEEHIIV_TIMEOUT_MS = 5000

// The input is type=email, so this only catches submissions that bypassed the
// browser. Anything vaguely addr-shaped passes; beehiiv validates for real.
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export async function subscribeEmail(
  email: string,
  builds: Builds | null = null,
): Promise<SubscribeResult> {
  if (!EMAIL.test(email)) return 'invalid'

  const apiKey = process.env.BEEHIIV_API_KEY
  const publicationId = process.env.BEEHIIV_PUBLICATION_ID

  // Unconfigured: pretend success so the whole flow — submit, redirect, footer
  // message — can be exercised without a key or a network call. Tests unset the
  // secrets themselves (app/router.test.ts) rather than this branching on the
  // runner. Production without secrets is a deploy mistake; say so.
  if (!apiKey || !publicationId) {
    if (process.env.NODE_ENV === 'production') {
      console.error('subscribe: BEEHIIV_API_KEY / BEEHIIV_PUBLICATION_ID are not set')
      return 'error'
    }
    console.log(`subscribe (not sent to beehiiv): ${email} — builds: ${builds ?? 'unanswered'}`)
    return 'ok'
  }

  try {
    const response = await fetch(
      `https://api.beehiiv.com/v2/publications/${publicationId}/subscriptions`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email,
          send_welcome_email: true,
          utm_source: 'adrop.in',
          utm_medium: 'site_footer',
          ...(builds ? { custom_fields: [{ name: BUILDS_FIELD, value: builds }] } : {}),
        }),
        signal: AbortSignal.timeout(BEEHIIV_TIMEOUT_MS),
      },
    )

    // beehiiv answers 201 whether the email is new or already on the list, so
    // a repeat subscriber just sees success — which is the truth.
    if (!response.ok) {
      console.error(`subscribe: beehiiv answered ${response.status}: ${await response.text()}`)
      return 'error'
    }

    // A 201 is not yet a subscriber: beehiiv verifies deliverability and dead
    // mailboxes come back `status: "invalid"` — they never reach the list, so
    // don't tell that reader they're on it.
    const body = (await response.json().catch(() => null)) as {
      data?: { status?: string }
    } | null
    const status = body?.data?.status ?? 'unknown'
    console.log(`subscribe: beehiiv accepted ${email} with status ${status}`)
    return status === 'invalid' ? 'invalid' : 'ok'
  } catch (error) {
    console.error('subscribe: beehiiv request failed', error)
    return 'error'
  }
}
