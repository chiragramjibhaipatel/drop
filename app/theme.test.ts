import assert from 'node:assert/strict'
import { test } from 'node:test'

import { DEFAULT_MODE, DEFAULT_THEME, PALETTES, readThemeCookie } from './ui/theme.ts'

test('palette ids are unique across both modes', () => {
  // The cookie stores a bare id and derives the mode from it, so a collision
  // between a dark and a light palette would silently pick the wrong mode.
  const ids = [...PALETTES.dark, ...PALETTES.light].map((palette) => palette.id)
  assert.deepEqual(ids, [...new Set(ids)])
})

test('a saved palette round-trips out of the cookie header', () => {
  assert.deepEqual(readThemeCookie('theme=warm-paper'), {
    id: 'warm-paper',
    mode: 'light',
    index: 2,
  })
  assert.deepEqual(readThemeCookie('other=1; theme=deep-teal; more=2'), {
    id: 'deep-teal',
    mode: 'dark',
    index: 1,
  })
})

test('anything unrecognised falls back to the default rather than throwing', () => {
  const fallback = { id: DEFAULT_THEME, mode: DEFAULT_MODE, index: 0 }
  for (const header of [null, undefined, '', 'theme=', 'theme=not-a-palette', 'nottheme=ember']) {
    assert.deepEqual(readThemeCookie(header), fallback, `header: ${JSON.stringify(header)}`)
  }
})

test('a cookie whose name merely ends in "theme" is not mistaken for ours', () => {
  assert.equal(readThemeCookie('mytheme=ember').id, DEFAULT_THEME)
})
