// The six palettes, matching public/styles/tokens/colors.css. Switching is a
// `data-theme` attribute on <html>; no colour values are set from JavaScript.
//
// The choice lives in a cookie, not localStorage, because the *server* has to
// know it. Every navigation re-renders the document and the runtime applies the
// server's <html> attributes — so anything the client sets after the fact gets
// clobbered on the next page. Rendering the reader's real palette server-side
// is the only version of this with no flash and nothing to overwrite.

export type Mode = 'dark' | 'light'

export interface Palette {
  id: string
  name: string
  /** Swatch colours only — the real values live in colors.css. */
  bg: string
  accent: string
}

export const PALETTES: Record<Mode, Palette[]> = {
  dark: [
    { id: 'nocturne', name: 'Nocturne', bg: '#161826', accent: '#9184d9' },
    { id: 'deep-teal', name: 'Deep Teal', bg: '#0f1d1c', accent: '#54c2ad' },
    { id: 'ember', name: 'Ember', bg: '#1f1613', accent: '#dd8c58' },
  ],
  light: [
    { id: 'porcelain', name: 'Porcelain', bg: '#f4f4f8', accent: '#6c5cc9' },
    { id: 'sea-glass', name: 'Sea Glass', bg: '#f1f6f5', accent: '#1e8a75' },
    { id: 'warm-paper', name: 'Warm Paper', bg: '#f7f3ee', accent: '#b96a2e' },
  ],
}

export const DEFAULT_MODE: Mode = 'dark'
export const DEFAULT_THEME = PALETTES.dark[0].id
export const THEME_COOKIE = 'theme'

/** What the server renders and the widget starts from. */
export type ThemeChoice = { id: string; mode: Mode; index: number }

const DEFAULT_CHOICE: ThemeChoice = { id: DEFAULT_THEME, mode: DEFAULT_MODE, index: 0 }

/**
 * Palette ids are unique across both lists, so the id alone carries the mode —
 * which is why the cookie is a bare id and needs no encoding.
 */
export function findPalette(id: string | undefined): ThemeChoice {
  for (const mode of ['dark', 'light'] as const) {
    const index = PALETTES[mode].findIndex((palette) => palette.id === id)
    if (index !== -1) return { id: PALETTES[mode][index].id, mode, index }
  }
  return DEFAULT_CHOICE
}

/** An unrecognised or missing cookie falls back to the default, never throws. */
export function readThemeCookie(cookieHeader: string | null | undefined): ThemeChoice {
  const match = cookieHeader?.match(new RegExp(`(?:^|;\\s*)${THEME_COOKIE}=([a-z-]+)`))
  return findPalette(match?.[1])
}
