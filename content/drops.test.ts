import assert from 'node:assert/strict'
import { test } from 'node:test'

import {
  collectTags,
  findNeighbours,
  getDraftPreview,
  getDrop,
  getTeaser,
  listDrops,
  publishedOnly,
} from './drops.ts'

test('the log lists every drop, with unpublished ones flagged upcoming', async () => {
  const all = await listDrops()

  assert.ok(all.length > 0, 'drops/ should contain at least one drop')
  assert.ok(publishedOnly(all).every((drop) => drop.status === 'published'))
  assert.ok(all.filter((drop) => drop.upcoming).every((drop) => drop.status !== 'published'))
})

test('an upcoming drop offers a teaser and never its body', async () => {
  const upcoming = (await listDrops()).filter((drop) => drop.upcoming)
  assert.ok(upcoming.length > 0, 'needs an unpublished drop to be worth asserting')

  for (const drop of upcoming) {
    assert.equal(await getDrop(drop.slug), undefined, `${drop.slug} must not serve its article`)

    const teaser = await getTeaser(drop.slug)
    assert.ok(teaser, `${drop.slug} should open on a teaser rather than 404`)
    assert.ok(
      !JSON.stringify(teaser).includes('Implementation prompt'),
      `${drop.slug} leaks article body into its teaser`,
    )
  }
})

test('a published drop has no teaser page', async () => {
  assert.equal(await getTeaser('005-shop-scoped-unique-constraints'), undefined)
})

test('notes kept for the author never reach the reader', async () => {
  const upcoming = (await listDrops()).filter((drop) => drop.upcoming)

  for (const drop of upcoming) {
    const teaser = JSON.stringify(await getTeaser(drop.slug))
    assert.ok(!teaser.includes('blocked_on'), `${drop.slug} leaks its blocked_on note`)
    assert.ok(!teaser.includes('uncaptured'), `${drop.slug} leaks an author-only note`)
  }
})

test('a draft body is only ever rendered by a development server', async () => {
  const upcoming = (await listDrops()).filter((drop) => drop.upcoming)

  for (const drop of upcoming) {
    assert.equal(
      await getDraftPreview(drop.slug),
      undefined,
      'NODE_ENV is not development here, which is how production behaves',
    )
  }
})

test('a drop parses into what the log row needs', async () => {
  const [drop] = await listDrops()

  assert.ok(drop.title.length > 0, 'title comes from the first heading')
  assert.match(drop.href, /^\/drops\/[a-z0-9-]+$/)
  assert.match(drop.readingTime, /^\d+ min$/)
  assert.ok(Number.isInteger(drop.number))
})

test('inline code in a title is unwrapped for plain-text use', async () => {
  const drops = await listDrops()
  assert.ok(
    drops.every((drop) => !drop.title.includes('`')),
    'titles land in <title> and log rows, where backticks would show literally',
  )
})

test('every drop carries a description short enough to survive a search result', async () => {
  const drops = await listDrops()

  for (const drop of drops) {
    assert.ok(drop.description, `${drop.slug} should describe itself for search and link previews`)
    assert.ok(
      drop.description.length <= 156,
      `${drop.slug} description is ${drop.description.length} chars — it would be cut mid-sentence`,
    )
  }
})

test('a description is prose, not leftover markdown', async () => {
  const drops = await listDrops()

  for (const drop of drops) {
    const description = drop.description ?? ''
    assert.ok(!description.includes('`'), `${drop.slug} leaks a backtick into its description`)
    assert.ok(!/\[.+\]\(/.test(description), `${drop.slug} leaks a markdown link`)
    assert.ok(!description.startsWith('#'), `${drop.slug} starts its description on a heading`)
    assert.doesNotMatch(
      description,
      /[\s,;:—-]…$/u,
      `${drop.slug} trails a space or dangling punctuation before its ellipsis`,
    )
  }
})

test('a hand-written teaser outranks the opening paragraph', async () => {
  const drops = await listDrops()
  const teased = drops.find((drop) => drop.slug === '006-blurhash-without-image-metafields')

  assert.ok(teased, 'drop 006 is the fixture here — update this test if it is renamed')
  assert.match(
    teased.description ?? '',
    /^Shopify has nowhere to put a BlurHash/,
    'the teaser is written for a stranger; the body opening is not',
  )
})

test('written dates are plain days, not timestamps', async () => {
  const drops = await listDrops()
  for (const drop of drops) {
    assert.match(drop.written, /^\d{4}-\d{2}-\d{2}$/, `${drop.slug} should carry a YYYY-MM-DD date`)
  }
})

test('drops are newest first', async () => {
  const drops = await listDrops()
  const numbers = drops.map((drop) => drop.number)
  assert.deepEqual(
    numbers,
    [...numbers].sort((a, b) => b - a),
  )
})

test('tags are derived from the drops themselves', async () => {
  const drops = await listDrops()
  const tags = collectTags(drops)
  assert.deepEqual(tags, [...new Set(tags)], 'no duplicates')
  assert.ok(tags.every((tag) => drops.some((drop) => drop.tags.includes(tag))))
})

test('code fences are highlighted, not left as plain text', async () => {
  const drop = await getDrop('001-fullscreen-app-window')

  assert.ok(drop, 'drop 001 should exist')
  assert.match(drop.html, /<pre[^>]*class="[^"]*shiki/, 'shiki wraps code in a styled <pre>')
  assert.match(drop.html, /--shiki-dark/, 'both colour themes are emitted for the mode toggle')
  assert.doesNotMatch(drop.html, /^<h1/m, 'the title is rendered by the page, not the body')
})

test('prev/next walks the log and stops at both ends', async () => {
  const drops = await listDrops()
  assert.ok(drops.length >= 2, 'needs two drops to have a neighbour at all')

  const newest = findNeighbours(drops, drops[0].slug)
  assert.equal(newest.newer, undefined, 'nothing is newer than the newest — no wrap-around')
  assert.equal(newest.older?.slug, drops[1].slug)

  const oldest = findNeighbours(drops, drops[drops.length - 1].slug)
  assert.equal(oldest.older, undefined, 'nothing is older than the oldest — no wrap-around')
  assert.equal(oldest.newer?.slug, drops[drops.length - 2].slug)

  assert.deepEqual(findNeighbours(drops, 'not-a-drop'), {}, 'an unknown slug has no neighbours')
})

test('prev/next only ever links to a drop that has shipped', async () => {
  const published = publishedOnly(await listDrops())

  for (const drop of published) {
    const { newer, older } = findNeighbours(published, drop.slug)
    for (const neighbour of [newer, older].filter((it) => it !== undefined)) {
      assert.equal(
        neighbour.status,
        'published',
        `${neighbour.slug} is not shipped, so reading on would be a dead end`,
      )
    }
  }
})

test('a slug that escapes the drops directory returns nothing', async () => {
  for (const slug of ['../package', 'does-not-exist']) {
    assert.equal(await getDrop(slug), undefined)
    assert.equal(await getTeaser(slug), undefined)
    assert.equal(await getDraftPreview(slug), undefined)
  }
})
