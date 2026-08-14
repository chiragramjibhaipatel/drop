import assert from 'node:assert/strict'
import { test } from 'node:test'

import { collectTags, findNeighbours, getDrop, listDrops } from './drops.ts'

test('drafts are hidden by default and visible on request', async () => {
  const published = await listDrops()
  const all = await listDrops({ includeDrafts: true })

  assert.ok(all.length > 0, 'drops/ should contain at least one drop')
  assert.ok(published.every((drop) => drop.status === 'published'))
  assert.ok(all.length >= published.length)
})

test('a drop parses into what the log row needs', async () => {
  const [drop] = await listDrops({ includeDrafts: true })

  assert.ok(drop.title.length > 0, 'title comes from the first heading')
  assert.match(drop.href, /^\/drops\/[a-z0-9-]+$/)
  assert.match(drop.readingTime, /^\d+ min$/)
  assert.ok(Number.isInteger(drop.number))
})

test('inline code in a title is unwrapped for plain-text use', async () => {
  const drops = await listDrops({ includeDrafts: true })
  assert.ok(
    drops.every((drop) => !drop.title.includes('`')),
    'titles land in <title> and log rows, where backticks would show literally',
  )
})

test('every drop carries a description short enough to survive a search result', async () => {
  const drops = await listDrops({ includeDrafts: true })

  for (const drop of drops) {
    assert.ok(drop.description, `${drop.slug} should describe itself for search and link previews`)
    assert.ok(
      drop.description.length <= 156,
      `${drop.slug} description is ${drop.description.length} chars — it would be cut mid-sentence`,
    )
  }
})

test('a description is prose, not leftover markdown', async () => {
  const drops = await listDrops({ includeDrafts: true })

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
  const drops = await listDrops({ includeDrafts: true })
  const teased = drops.find((drop) => drop.slug === '006-blurhash-without-image-metafields')

  assert.ok(teased, 'drop 006 is the fixture here — update this test if it is renamed')
  assert.match(
    teased.description ?? '',
    /^Shopify has nowhere to put a BlurHash/,
    'the teaser is written for a stranger; the body opening is not',
  )
})

test('written dates are plain days, not timestamps', async () => {
  const drops = await listDrops({ includeDrafts: true })
  for (const drop of drops) {
    assert.match(drop.written, /^\d{4}-\d{2}-\d{2}$/, `${drop.slug} should carry a YYYY-MM-DD date`)
  }
})

test('drops are newest first', async () => {
  const drops = await listDrops({ includeDrafts: true })
  const numbers = drops.map((drop) => drop.number)
  assert.deepEqual(numbers, [...numbers].sort((a, b) => b - a))
})

test('tags are derived from the drops themselves', async () => {
  const drops = await listDrops({ includeDrafts: true })
  const tags = collectTags(drops)
  assert.deepEqual(tags, [...new Set(tags)], 'no duplicates')
  assert.ok(tags.every((tag) => drops.some((drop) => drop.tags.includes(tag))))
})

test('code fences are highlighted, not left as plain text', async () => {
  const drop = await getDrop('001-fullscreen-app-window', { includeDrafts: true })

  assert.ok(drop, 'drop 001 should exist')
  assert.match(drop.html, /<pre[^>]*class="[^"]*shiki/, 'shiki wraps code in a styled <pre>')
  assert.match(drop.html, /--shiki-dark/, 'both colour themes are emitted for the mode toggle')
  assert.doesNotMatch(drop.html, /^<h1/m, 'the title is rendered by the page, not the body')
})

test('prev/next walks the log and stops at both ends', async () => {
  const drops = await listDrops({ includeDrafts: true })
  assert.ok(drops.length >= 2, 'needs two drops to have a neighbour at all')

  const newest = findNeighbours(drops, drops[0].slug)
  assert.equal(newest.newer, undefined, 'nothing is newer than the newest — no wrap-around')
  assert.equal(newest.older?.slug, drops[1].slug)

  const oldest = findNeighbours(drops, drops[drops.length - 1].slug)
  assert.equal(oldest.older, undefined, 'nothing is older than the oldest — no wrap-around')
  assert.equal(oldest.newer?.slug, drops[drops.length - 2].slug)

  assert.deepEqual(findNeighbours(drops, 'not-a-drop'), {}, 'an unknown slug has no neighbours')
})

test('prev/next never links to a drop the reader cannot open', async () => {
  const published = await listDrops()
  const slugs = new Set(published.map((drop) => drop.slug))

  for (const drop of published) {
    const { newer, older } = findNeighbours(published, drop.slug)
    for (const neighbour of [newer, older].filter((it) => it !== undefined)) {
      assert.ok(slugs.has(neighbour.slug), `${neighbour.slug} would 404 in production`)
    }
  }
})

test('a slug that escapes the drops directory returns nothing', async () => {
  assert.equal(await getDrop('../package', { includeDrafts: true }), undefined)
  assert.equal(await getDrop('does-not-exist', { includeDrafts: true }), undefined)
})
