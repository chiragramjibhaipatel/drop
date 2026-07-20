import { clientEntry, on, type Handle } from 'remix/ui'

/** What's in progress right now. Edit this list; it isn't derived from anything. */
export const BENCH = [
  { label: 'Building', body: 'A checkout UI extension series — scaffold to review-ready listing.' },
  { label: 'Writing', body: 'Shopify Functions in production: limits, testing, deployment.' },
  { label: 'Recording', body: 'Sixty-second Remix loader + Admin GraphQL builds.' },
]

function Horn() {
  return () => (
    <svg width="32" height="18" viewBox="0 0 72 40" style={{ display: 'block', filter: 'drop-shadow(0 1px 1px rgba(0,0,0,0.3))' }}>
      <defs>
        <linearGradient id="horngold" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#f6e3a6" />
          <stop offset="0.4" stop-color="#dfb254" />
          <stop offset="1" stop-color="#8a6a2f" />
        </linearGradient>
        <linearGradient id="hornbulb" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#e87a42" />
          <stop offset="0.5" stop-color="#d4551f" />
          <stop offset="1" stop-color="#a53c12" />
        </linearGradient>
      </defs>
      <path d="M24 19 C33 15 41 16 40 23 C39 30 28 30 28.5 24 C29 18.5 38 15 47 15" fill="none" stroke="url(#horngold)" stroke-width="4.5" stroke-linecap="round" />
      <path fill="url(#horngold)" d="M26 15.5 L11 5.5 C5 11.5 5 28.5 11 34.5 L26 24.5 Z" />
      <ellipse cx="9.6" cy="20" rx="4.4" ry="14.6" fill="#e8c26a" />
      <ellipse cx="9.6" cy="20" rx="2.7" ry="12" fill="#6e5222" />
      <rect x="44.5" y="10.5" width="6" height="9" rx="1.5" fill="url(#horngold)" />
      <path fill="url(#hornbulb)" d="M50 15 C50 7.5 56.5 3.5 62 5.5 C69 8 70.5 19.5 64.5 24 C58 28.8 50 24 50 15 Z" />
      <ellipse cx="58" cy="10" rx="3.4" ry="2" fill="#f09a6a" opacity="0.55" transform="rotate(-24 58 10)" />
    </svg>
  )
}

function Wave() {
  return () => (
    <svg class="horn-wave" width="22" height="26" viewBox="0 0 22 26" style={{ position: 'absolute', right: '100%', marginRight: '1px', top: '50%', marginTop: '-13px', overflow: 'visible' }}>
      <path d="M15 8 A 7 7 0 0 0 15 18" stroke="var(--accent)" fill="none" stroke-width="2" stroke-linecap="round" />
      <path d="M9 4.5 A 12 12 0 0 0 9 21.5" stroke="var(--accent)" fill="none" stroke-width="2" stroke-linecap="round" />
      <path d="M3 1 A 17 17 0 0 0 3 25" stroke="var(--accent)" fill="none" stroke-width="2" stroke-linecap="round" />
    </svg>
  )
}

/** A two-tone honk, synthesized rather than shipped as an audio file. */
function playHorn(context: AudioContext) {
  const now = context.currentTime
  const gain = context.createGain()
  const lowpass = context.createBiquadFilter()

  lowpass.type = 'lowpass'
  lowpass.frequency.value = 1400
  lowpass.Q.value = 2

  gain.gain.setValueAtTime(0.0001, now)
  gain.gain.exponentialRampToValueAtTime(0.22, now + 0.035)
  gain.gain.setValueAtTime(0.22, now + 0.4)
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.62)

  for (const frequency of [311, 415]) {
    const oscillator = context.createOscillator()
    oscillator.type = 'sawtooth'
    oscillator.frequency.setValueAtTime(frequency, now)
    oscillator.frequency.setValueAtTime(frequency, now + 0.42)
    oscillator.frequency.exponentialRampToValueAtTime(frequency * 0.88, now + 0.6)
    oscillator.connect(lowpass)
    oscillator.start(now)
    oscillator.stop(now + 0.65)
  }

  lowpass.connect(gain)
  gain.connect(context.destination)
}

export const Bench = clientEntry(
  import.meta.url,
  function Bench(handle: Handle) {
    let ringing: number | null = null
    let context: AudioContext | undefined
    let timer: ReturnType<typeof setTimeout> | undefined

    handle.signal.addEventListener('abort', () => clearTimeout(timer))

    function honk(index: number) {
      // Constructed on first press: browsers reject audio contexts made before
      // a user gesture.
      context ??= new AudioContext()
      if (context.state === 'suspended') void context.resume()
      playHorn(context)

      clearTimeout(timer)
      ringing = index
      handle.update()
      timer = setTimeout(() => {
        ringing = null
        handle.update()
      }, 750)
    }

    return () => (
      <div class="bench-grid">
        {BENCH.map((card, index) => (
          <div key={card.label} class="bench-card">
            <span class="bench-card__label">{card.label}</span>
            <span class="bench-card__body">{card.body}</span>
            <span
              class="horn-btn"
              role="button"
              tabIndex={0}
              title="Honk for updates"
              aria-label={`Honk for updates about ${card.label.toLowerCase()}`}
              mix={[
                on('click', () => honk(index)),
                on('keydown', (event) => {
                  if (event.key !== 'Enter' && event.key !== ' ') return
                  event.preventDefault()
                  honk(index)
                }),
              ]}
            >
              {ringing === index ? <Wave /> : null}
              <Horn />
            </span>
          </div>
        ))}
      </div>
    )
  },
)
