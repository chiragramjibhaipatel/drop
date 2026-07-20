// The six palettes, matching public/styles/tokens/colors.css. Switching is a
// `data-theme` attribute on <html>; no colour values are set from JavaScript.
//
// ponytail: the server renders DEFAULT_THEME, so a reader who picked Warm Paper
// sees one frame of Nocturne before hydration. Fixing it properly means a
// blocking inline script in <head> reading localStorage. Add that if the flash
// annoys anyone.

export interface Palette {
  id: string
  name: string
  /** Swatch colours only — the real values live in colors.css. */
  bg: string
  accent: string
}

export const PALETTES: Record<'dark' | 'light', Palette[]> = {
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

export const DEFAULT_MODE = 'dark'
export const DEFAULT_THEME = PALETTES.dark[0].id
export const THEME_STORAGE_KEY = 'theme'
