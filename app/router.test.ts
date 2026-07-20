import assert from 'node:assert/strict'
import { test } from 'node:test'

import { router } from './router.ts'

const get = (path: string) => router.fetch(new Request(`http://localhost${path}`))

test('a missing shot renders a placeholder image', async () => {
  const response = await get('/drops/001-fullscreen-app-window/shot-1.png')

  assert.equal(response.status, 200)
  assert.equal(response.headers.get('Content-Type'), 'image/svg+xml')
  assert.match(await response.text(), /not captured yet/)
})

test('a shot filename carrying markup is rejected, not echoed', async () => {
  // Path segments arrive URL-decoded, so this reaches the action as
  // `<image href=x onerror=alert(1)>.png`. Served as image/svg+xml and opened
  // directly, an echoed payload would execute on our own origin.
  const payload = encodeURIComponent('<image href=x onerror=alert(1)>.png')
  const response = await get(`/drops/001-fullscreen-app-window/${payload}`)

  assert.equal(response.status, 404)
  assert.doesNotMatch(await response.text(), /onerror/)
})

test('a shot path cannot climb out of its drop directory', async () => {
  for (const path of [
    '/drops/001-fullscreen-app-window/..%2F..%2Fpackage.json',
    '/drops/..%2F..%2Fetc/passwd.png',
  ]) {
    const response = await get(path)
    assert.ok(response.status === 404, `${path} should not resolve`)
  }
})
