import assert from 'node:assert/strict'
import { test } from 'node:test'

import { router } from './router.ts'
import { BUILDS, parseBuilds } from './ui/subscribe.ts'

const get = (path: string) => router.fetch(new Request(`http://localhost${path}`))

// Unset here rather than having newsletter.ts branch on NODE_ENV: with no
// secrets the relay short-circuits, so these exercise the full submit →
// redirect → message flow hermetically even on a machine that has the keys
// exported. Removing this is how you'd test the real beehiiv call.
delete process.env.BEEHIIV_API_KEY
delete process.env.BEEHIIV_PUBLICATION_ID

const subscribe = (body: Record<string, string>, headers: Record<string, string> = {}) =>
  router.fetch(
    new Request('http://localhost/subscribe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded', ...headers },
      body: new URLSearchParams(body),
    }),
  )

test('subscribing redirects back to the footer with a success message', async () => {
  const response = await subscribe({ email: 'reader@example.com' })

  assert.equal(response.status, 303)
  assert.equal(response.headers.get('Location'), '/?subscribed=ok#subscribe')
})

test('a malformed email is turned away, not relayed', async () => {
  const bodies: Record<string, string>[] = [{}, { email: 'not-an-email' }, { email: 'a b@example.com' }]
  for (const body of bodies) {
    const response = await subscribe(body)
    assert.equal(response.headers.get('Location'), '/?subscribed=invalid#subscribe')
  }
})

test('the build question is optional and does not block subscribing', async () => {
  const response = await subscribe({ email: 'reader@example.com' })

  assert.equal(response.headers.get('Location'), '/?subscribed=ok#subscribe')
})

test('an answer to the build question is accepted', async () => {
  for (const builds of BUILDS) {
    const response = await subscribe({ email: 'reader@example.com', builds })
    assert.equal(response.headers.get('Location'), '/?subscribed=ok#subscribe')
  }
})

test('an answer that is not on the list is dropped, not relayed', () => {
  assert.equal(parseBuilds('Both'), 'Both')
  assert.equal(parseBuilds('anything else'), null)
  assert.equal(parseBuilds(undefined), null)
})

test('the footer offers every build option', async () => {
  const html = await (await get('/')).text()

  for (const builds of BUILDS) {
    assert.match(html, new RegExp(`value="${builds.replace('&', '&amp;')}"`))
  }
})

test('a fetch submission gets JSON in place of the redirect', async () => {
  const response = await subscribe(
    { email: 'reader@example.com' },
    { Accept: 'application/json' },
  )

  assert.equal(response.status, 200)
  assert.deepEqual(await response.json(), { result: 'ok' })
})

test('the footer shows the outcome after the redirect', async () => {
  const response = await get('/?subscribed=ok')

  assert.equal(response.status, 200)
  assert.match(await response.text(), /the next drop lands in your inbox/)
})

test('an unknown subscribed value renders no message', async () => {
  const response = await get('/?subscribed=<script>alert(1)</script>')

  assert.equal(response.status, 200)
  assert.doesNotMatch(await response.text(), /subscribe__note/)
})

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
