import { clientEntry, on, type Handle } from 'remix/ui'

// Type-only: pulling newsletter.ts's code into the client bundle would ship
// the server-side beehiiv call to the browser for nothing.
import type { SubscribeResult } from '../newsletter.ts'

// `type`, not `interface` — client entry props must be assignable to Remix's
// SerializableProps index signature, which interfaces don't get.
type SubscribeFormProps = {
  /** Where the form POSTs — and the fetch target once this island hydrates. */
  action: string
  /** Result carried back in `?subscribed=…` by the no-JS redirect flow. */
  initial: SubscribeResult | null
}

const NOTES: Record<Exclude<SubscribeResult, 'ok'>, string> = {
  invalid: "That email didn't look right — give it another go.",
  error: 'Something broke on my end — try again, or just email me.',
}

// No double opt-in on the publication, so subscribing is already done here —
// don't send the reader to their inbox for a confirmation that never comes.
const DONE = "You're in — the next drop lands in your inbox."

const PACE = 'No schedule — an email when a drop ships, silence when nothing has.'

/**
 * The footer signup. With JS it submits via fetch and swaps to the done state
 * in place; without, it is a plain document POST that the /subscribe action
 * answers with a redirect back to the footer (see actions/controller.tsx).
 */
export const SubscribeForm = clientEntry(
  import.meta.url,
  function SubscribeForm(handle: Handle<SubscribeFormProps>) {
    let status: 'idle' | 'sending' | SubscribeResult = handle.props.initial ?? 'idle'

    async function submit(event: Event) {
      event.preventDefault()
      const form = event.currentTarget as HTMLFormElement
      const body = new FormData(form)

      status = 'sending'
      handle.update()

      try {
        // The Accept header is what asks the action for JSON instead of the
        // no-JS redirect.
        const response = await fetch(form.action, {
          method: 'POST',
          body,
          headers: { Accept: 'application/json' },
        })
        const data: unknown = response.ok ? await response.json() : null
        const result =
          data && typeof data === 'object' && 'result' in data ? data.result : undefined
        status = result === 'ok' || result === 'invalid' ? result : 'error'
      } catch {
        status = 'error'
      }
      handle.update()
    }

    return () => {
      if (status === 'ok') {
        return (
          <div class="subscribe">
            <p class="subscribe__note subscribe__note--ok" role="status">
              {DONE}
            </p>
            <p class="subscribe__pace">{PACE}</p>
          </div>
        )
      }

      const sending = status === 'sending'
      return (
        <form
          class="subscribe"
          method="post"
          action={handle.props.action}
          mix={on<HTMLFormElement>('submit', submit)}
        >
          <label for="email">New drops, straight to your inbox</label>
          <div class="subscribe__row">
            <input
              id="email"
              name="email"
              type="email"
              placeholder="you@example.com"
              required
              disabled={sending}
            />
            <button type="submit" disabled={sending}>
              {sending ? 'Subscribing…' : 'Subscribe'}
            </button>
          </div>
          <p class="subscribe__pace">{PACE}</p>
          {status === 'invalid' || status === 'error' ? (
            <p class={`subscribe__note subscribe__note--${status}`} role="status">
              {NOTES[status]}
            </p>
          ) : null}
        </form>
      )
    }
  },
)
