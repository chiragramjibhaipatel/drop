// Drops are markdown files in `drops/`. That directory is the source of truth:
// the site reads it, and the `drop` skill writes it. Nothing here is generated,
// cached, or duplicated into a database.
//
// Nothing in this file imports Remix.

import * as fs from 'node:fs/promises'
import * as path from 'node:path'

import matter from 'gray-matter'

import { countWords, extractSummary, extractTitle, renderMarkdown } from './markdown.ts'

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
      // A hand-written teaser beats a machine-cut opening line, so it wins when
      // the author supplied one.
      description:
        typeof data.teaser === 'string' && data.teaser.trim()
          ? extractSummary(data.teaser)
          : extractSummary(content),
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

export interface ListOptions {
  /**
   * For `getDrop`: drafts are readable while writing, never in production.
   * For `listDrops`: unpublished drops are listed as "upcoming" — the homepage
   * passes true so readers can see what's coming, without being able to open it.
   */
  includeDrafts?: boolean
}

/** Newest first. The homepage sorts client-side from here. */
export async function listDrops({ includeDrafts = false }: ListOptions = {}): Promise<Drop[]> {
  const entries = await fs.readdir(DROPS_DIR)
  const slugs = entries.filter((name) => name.endsWith('.md')).map((name) => name.slice(0, -3))

  const drops = await Promise.all(
    slugs.map(async (slug) => {
      try {
        return (await readDrop(slug)).drop
      } catch (error) {
        // Unpublished drops now reach production listings, so a half-written
        // one must not take the whole homepage down with it.
        console.warn(`Skipping ${slug}.md — ${(error as Error).message}`)
        return undefined
      }
    }),
  )

  return drops
    .filter((drop) => drop !== undefined)
    .filter((drop) => !drop.upcoming || includeDrafts)
    .sort((a, b) => b.number - a.number)
}

/** The full article. Returns undefined when there is no such drop. */
export async function getDrop(
  slug: string,
  { includeDrafts = false }: ListOptions = {},
): Promise<DropPage | undefined> {
  // Reject anything that could climb out of drops/ before it reaches the disk.
  if (!/^[a-z0-9-]+$/.test(slug)) return undefined

  let parsed
  try {
    parsed = await readDrop(slug)
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return undefined
    throw error
  }

  const { drop, body, data } = parsed
  if (drop.status !== 'published' && !includeDrafts) return undefined

  return {
    ...drop,
    html: await renderMarkdown(stripTitle(body)),
    verifiedAgainst: data.verified_against ? String(data.verified_against) : undefined,
    shopifyApiVersion: data.shopify_api_version ? String(data.shopify_api_version) : undefined,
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
