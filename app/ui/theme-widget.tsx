import { clientEntry, on, type Handle } from 'remix/ui'

import { type Mode, PALETTES, THEME_COOKIE, type ThemeChoice } from './theme.ts'

// `type`, not `interface` — client entry props must be assignable to Remix's
// SerializableProps index signature, which interfaces don't get.
type ThemeWidgetProps = {
  /** The server already rendered this palette, so there is nothing to restore. */
  theme: ThemeChoice
}

/** Floating palette picker. Sets `data-theme` / `data-mode` on <html>. */
export const ThemeWidget = clientEntry(
  import.meta.url,
  function ThemeWidget(handle: Handle<ThemeWidgetProps>) {
    let mode: Mode = handle.props.theme.mode
    let index = handle.props.theme.index
    let open = false

    function apply() {
      const palette = PALETTES[mode][index] ?? PALETTES[mode][0]
      document.documentElement.dataset.theme = palette.id
      document.documentElement.dataset.mode = mode
      // A cookie, not localStorage: the server reads this on the next render,
      // which is what stops the palette snapping back on navigation. Not
      // HttpOnly by design — this line is the only writer.
      document.cookie = `${THEME_COOKIE}=${palette.id};path=/;max-age=31536000;samesite=lax`
    }

    return () => {
      const palettes = PALETTES[mode]

      return (
        <div class="theme-widget">
          {open ? (
            <div class="picker">
              <span class="picker__heading">{mode === 'dark' ? 'Dark palettes' : 'Light palettes'}</span>
              <div class="swatches">
                {palettes.map((palette, i) => (
                  <button
                    key={palette.id}
                    class="swatch"
                    title={palette.name}
                    aria-label={palette.name}
                    aria-pressed={i === index}
                    // backgroundImage, not the `background` shorthand — the
                    // shorthand resets the background-clip that .swatch sets.
                    style={{
                      backgroundImage: `linear-gradient(135deg, ${palette.bg} 50%, ${palette.accent} 50%)`,
                    }}
                    mix={on('click', () => {
                      index = i
                      apply()
                      handle.update()
                    })}
                  />
                ))}
              </div>
            </div>
          ) : null}

          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              class="pill"
              mix={on('click', () => {
                open = !open
                handle.update()
              })}
            >
              Colors
            </button>
            <button
              class="pill pill--mode"
              mix={on('click', () => {
                mode = mode === 'dark' ? 'light' : 'dark'
                index = 0
                apply()
                handle.update()
              })}
            >
              {mode === 'dark' ? 'Light mode' : 'Dark mode'}
            </button>
          </div>
        </div>
      )
    }
  },
)
