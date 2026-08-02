import { clientEntry, on, type Handle } from 'remix/ui'

import { DEFAULT_MODE, PALETTES, THEME_STORAGE_KEY } from './theme.ts'

type Mode = 'dark' | 'light'

/** Floating palette picker. Sets `data-theme` / `data-mode` on <html>. */
export const ThemeWidget = clientEntry(
  import.meta.url,
  function ThemeWidget(handle: Handle) {
    let mode: Mode = DEFAULT_MODE
    let index = 0
    let open = false

    // Restore the saved choice as soon as we hydrate.
    handle.queueTask(() => {
      const saved = read()
      if (!saved) return
      mode = saved.mode
      index = saved.index
      apply()
      handle.update()
    })

    function read(): { mode: Mode; index: number } | undefined {
      try {
        const raw = localStorage.getItem(THEME_STORAGE_KEY)
        if (!raw) return undefined
        const parsed = JSON.parse(raw)
        const savedMode: Mode = parsed.mode === 'light' ? 'light' : 'dark'
        const savedIndex = Number.isInteger(parsed.index) ? parsed.index : 0
        return { mode: savedMode, index: Math.min(savedIndex, PALETTES[savedMode].length - 1) }
      } catch {
        return undefined
      }
    }

    function apply() {
      const palette = PALETTES[mode][index] ?? PALETTES[mode][0]
      document.documentElement.dataset.theme = palette.id
      document.documentElement.dataset.mode = mode
      try {
        localStorage.setItem(THEME_STORAGE_KEY, JSON.stringify({ mode, index }))
      } catch {
        // A reader with storage disabled just loses the preference between visits.
      }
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
