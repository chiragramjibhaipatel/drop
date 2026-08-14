// Markdown → HTML, with syntax highlighting applied at render time.
//
// Nothing in this file imports Remix. It is plain Node, so it can be tested
// without booting a server and survives a change of web framework.

import { Marked } from 'marked'
import { createHighlighter, type Highlighter } from 'shiki'

// ponytail: one light + one dark code theme, switched by the site's mode
// toggle. The design system has 6 palettes, but shiki would then emit 6 colour
// variables per token and code-heavy pages are most of this site. If per-palette
// code colour ever matters, pass all 6 to `themes` and add one CSS rule each.
const CODE_THEMES = { light: 'github-light', dark: 'github-dark' } as const

// Languages actually used in drops. Shiki loads grammars eagerly, so listing
// them keeps startup honest; an unlisted language falls back to plain text.
const LANGUAGES = ['tsx', 'ts', 'jsx', 'js', 'json', 'bash', 'html', 'css', 'yaml', 'liquid', 'md']

let highlighterPromise: Promise<Highlighter> | undefined

function getHighlighter(): Promise<Highlighter> {
  highlighterPromise ??= createHighlighter({
    themes: Object.values(CODE_THEMES),
    langs: LANGUAGES,
  })
  return highlighterPromise
}

async function highlight(code: string, lang: string | undefined): Promise<string> {
  const highlighter = await getHighlighter()
  const language = lang && LANGUAGES.includes(lang) ? lang : 'text'

  return highlighter.codeToHtml(code, {
    lang: language,
    themes: CODE_THEMES,
    // Emit --shiki-light / --shiki-dark custom properties instead of baking in
    // one theme's colours, so the mode toggle can switch code with the page.
    defaultColor: false,
  })
}

const marked = new Marked({
  async: true,
  gfm: true,
  async walkTokens(token) {
    if (token.type !== 'code') return
    token.text = await highlight(token.text, token.lang)
    token.escaped = true
  },
  renderer: {
    // walkTokens has already produced complete <pre> markup; pass it through
    // rather than letting marked wrap it in a second <pre><code>.
    code({ text }) {
      return text
    },
  },
})

export async function renderMarkdown(source: string): Promise<string> {
  return marked.parse(source)
}

/**
 * First `# ` heading, which is how every drop states its title.
 *
 * Titles are used as plain text — log rows, <title>, the article h1 — so inline
 * code is unwrapped. Drop titles routinely contain API names in backticks.
 */
export function extractTitle(source: string): string | undefined {
  const heading = source.match(/^#\s+(.+)$/m)?.[1]
  return heading ? unwrapInlineCode(heading).trim() : undefined
}

/** Backticks show literally anywhere markdown isn't rendered — titles, list rows. */
export function unwrapInlineCode(text: string): string {
  return text.replace(/`([^`]+)`/g, '$1')
}

/** Whole words, for reading time. Fences are counted — code is read too, slower. */
export function countWords(source: string): number {
  return source.split(/\s+/).filter(Boolean).length
}

const SUMMARY_LIMIT = 155

/**
 * The drop's opening paragraph as plain prose, for a meta description.
 *
 * Search engines and link previews show roughly 155 characters and cut mid-word
 * if you let them, so this trims on a word boundary instead. Structural openers
 * — headings, quotes, lists, fences, comments — are skipped: every drop leads
 * with a paragraph, and one that doesn't should fall back rather than emit
 * markup as a description.
 */
export function extractSummary(source: string, limit = SUMMARY_LIMIT): string | undefined {
  const body = source.replace(/^#\s+.+$/m, '')
  const paragraph = body
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .find((block) => block && !/^(#{1,6}\s|>|[-*+]\s|\d+\.\s|```|<!--|<)/.test(block))

  if (!paragraph) return undefined

  const text = paragraph
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/(?<!\*)\*([^*]+)\*(?!\*)/g, '$1')
    .replace(/\s+/g, ' ')
    .trim()

  if (!text) return undefined
  if (text.length <= limit) return text

  const clipped = text.slice(0, limit)
  const lastSpace = clipped.lastIndexOf(' ')
  const trimmed = clipped
    .slice(0, lastSpace > 0 ? lastSpace : clipped.length)
    .replace(/[\s,;:.—-]+$/, '')
  return `${trimmed}…`
}
