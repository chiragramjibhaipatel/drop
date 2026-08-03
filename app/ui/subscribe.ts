// The vocabulary the subscribe flow shares across the wire — the union, and the
// narrowing both ends need. It lives here rather than in app/newsletter.ts so
// the client island can import it as a *value*: newsletter.ts holds the API key
// and the outbound beehiiv call, and must never reach the browser.
//
// Same arrangement as theme.ts, for the same reason.

/** What the reader is told after submitting, keyed into copy in the footer. */
export type SubscribeResult = 'ok' | 'invalid' | 'error'

const SUBSCRIBE_RESULTS: SubscribeResult[] = ['ok', 'invalid', 'error']

/**
 * Narrow an untrusted result to a known one, or null. Both ends need this: the
 * server for `?subscribed=`, the island for the action's JSON reply.
 */
export function parseSubscribeResult(value: unknown): SubscribeResult | null {
  return SUBSCRIBE_RESULTS.find((result) => result === value) ?? null
}

export const BUILDS_FIELD = 'builds'

export const BUILDS = ['Liquid themes', 'Apps & extensions', 'Both'] as const

export type Builds = (typeof BUILDS)[number]

export function parseBuilds(value: unknown): Builds | null {
  return BUILDS.find((option) => option === value) ?? null
}
