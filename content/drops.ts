// Drops are markdown files in `drops/`. That directory is the source of truth:
// the site reads it, and the `drop` skill writes it. Nothing here is generated,
// cached, or duplicated into a database.
//
// Nothing in this file imports Remix.

import * as fs from 'node:fs/promises'
import * as path from 'node:path'

import matter from 'gray-matter'

import {
  countWords,
  extractSummary,
  extractTitle,
  renderMarkdown,
  unwrapInlineCode,
} from './markdown.ts'

const DROPS_DIR = path.join(process.cwd(), 'drops')
const WORDS_PER_MINUTE = 220

export type DropStatus = 'draft' | 'ready' | 'published'

// `type`, not `interface`: these cross into client entries, whose props must be
// assignable to Remix's SerializableProps index signature. Interfaces do not get
// an implicit index signature; type aliases do.
export type Drop = {
  slug: string
  number: number
  title: string
  kind: string
  tags: string[]
  status: DropStatus
  /** Anything not yet published — the log lists these above what's shipped. */
  upcoming: boolean
  /** Opening prose, trimmed for a meta description and a link preview. */
  description?: string
  hasTeaser: boolean
  written: string
  readingTime: string
  href: string
}

export type DropPage = Drop & {
  html: string
  /** Frontmatter's honest record of what this was actually verified against. */
  verifiedAgainst?: string
  shopifyApiVersion?: string
}

export type DropTeaser = Drop & {
  teaserHtml?: string
  covers: string[]
}

export class DropError extends Error {}

function parse(
  slug: string,
  source: string,
): { drop: Drop; body: string; data: Record<string, unknown> } {
  const { data, content } = matter(source)

  const title = extractTitle(content)
  if (!title) {
    throw new DropError(`${slug}.md has no "# " heading, so it has no title.`)
  }
  if (typeof data.drop !== 'number') {
    throw new DropError(`${slug}.md is missing a numeric "drop:" in its frontmatter.`)
  }

  const minutes = Math.max(1, Math.round(countWords(content) / WORDS_PER_MINUTE))
  const status: DropStatus = data.status ?? 'draft'
  const hasTeaser = typeof data.teaser === 'string' && data.teaser.trim().length > 0

  return {
    body: content,
    data,
    drop: {
      slug,
      number: data.drop,
      title,
      kind: data.kind ?? 'Article',
      tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
      status,
      upcoming: status !== 'published',
      description: hasTeaser ? extractSummary(String(data.teaser)) : extractSummary(content),
      hasTeaser,
      written: toIsoDate(data.written),
      readingTime: `${minutes} min`,
      href: `/drops/${slug}`,
    },
  }
}

async function readDrop(slug: string) {
  const source = await fs.readFile(path.join(DROPS_DIR, `${slug}.md`), 'utf8')
  return parse(slug, source)
}

export const DRAFTS_VISIBLE = process.env.NODE_ENV === 'development'

export async function listDrops(): Promise<Drop[]> {
  const entries = await fs.readdir(DROPS_DIR)
  const slugs = entries.filter((name) => name.endsWith('.md')).map((name) => name.slice(0, -3))

  const drops = await Promise.all(
    slugs.map(async (slug) => {
      try {
        return (await readDrop(slug)).drop
      } catch (error) {
        console.warn(`Skipping ${slug}.md — ${(error as Error).message}`)
        return undefined
      }
    }),
  )

  return drops.filter((drop) => drop !== undefined).sort((a, b) => b.number - a.number)
}

export function publishedOnly(drops: Drop[]): Drop[] {
  return drops.filter((drop) => !drop.upcoming)
}

async function load(slug: string) {
  if (!/^[a-z0-9-]+$/.test(slug)) return undefined

  try {
    return await readDrop(slug)
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return undefined
    throw error
  }
}

async function toArticle(parsed: Awaited<ReturnType<typeof readDrop>>): Promise<DropPage> {
  const { drop, body, data } = parsed
  return {
    ...drop,
    html: await renderMarkdown(stripTitle(body)),
    verifiedAgainst: data.verified_against ? String(data.verified_against) : undefined,
    shopifyApiVersion: data.shopify_api_version ? String(data.shopify_api_version) : undefined,
  }
}

export async function getDrop(slug: string): Promise<DropPage | undefined> {
  const parsed = await load(slug)
  if (!parsed || parsed.drop.status !== 'published') return undefined
  return toArticle(parsed)
}

export async function getDraftPreview(slug: string): Promise<DropPage | undefined> {
  if (!DRAFTS_VISIBLE) return undefined
  const parsed = await load(slug)
  if (!parsed || parsed.drop.status === 'published') return undefined
  return toArticle(parsed)
}

export async function getTeaser(slug: string): Promise<DropTeaser | undefined> {
  const parsed = await load(slug)
  if (!parsed || parsed.drop.status === 'published') return undefined

  const { drop, data } = parsed
  return {
    ...drop,
    teaserHtml: typeof data.teaser === 'string' ? await renderMarkdown(data.teaser) : undefined,
    covers: Array.isArray(data.covers)
      ? data.covers.map((item) => unwrapInlineCode(String(item)))
      : [],
  }
}

/**
 * YAML dates arrive parsed as `Date`, whose default string form is a full
 * timestamp with a timezone. Drops only ever state a day.
 */
function toIsoDate(value: unknown): string {
  if (value instanceof Date) return value.toISOString().slice(0, 10)
  return value ? String(value) : ''
}

/** The page renders the title itself, so drop it from the body. */
function stripTitle(body: string): string {
  return body.replace(/^#\s+.+$/m, '').trimStart()
}

/**
 * The drops either side of `slug` in a newest-first list — what prev/next on a
 * drop page links to. Pass the same list the page was allowed to see, so a
 * production page never links out to an unpublished drop.
 *
 * ponytail: no wrap-around. At the ends the link is simply absent, which is
 * honest about there being nothing there. Revisit if the log ever gets long
 * enough that readers want to cycle.
 */
export function findNeighbours(drops: Drop[], slug: string): { newer?: Drop; older?: Drop } {
  const at = drops.findIndex((drop) => drop.slug === slug)
  if (at === -1) return {}
  return { newer: drops[at - 1], older: drops[at + 1] }
}

/** Filter chips are derived from what is actually published, never hardcoded. */
export function collectTags(drops: Drop[]): string[] {
  return [...new Set(drops.flatMap((drop) => drop.tags))].sort()
}
