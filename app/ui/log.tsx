import { clientEntry, on, type Handle } from 'remix/ui'

import type { Drop } from '../../content/drops.ts'

type LogProps = {
  drops: Drop[]
  tags: string[]
  /** In dev, upcoming rows link through so drafts can be previewed. */
  preview: boolean
}

const SORT_LABELS = { newest: 'Newest ↓', oldest: 'Oldest ↑' } as const
type Sort = keyof typeof SORT_LABELS

/**
 * The log renders fully on the server; sorting and filtering are the only
 * things that need the browser. Drops arrive newest-first from `listDrops`,
 * with anything unpublished flagged `upcoming` — those are pinned to the top
 * whatever the sort says, because "what's next" is the reason to look.
 */
export const Log = clientEntry(
  import.meta.url,
  function Log(handle: Handle<LogProps>) {
    let sort: Sort = 'newest'
    let selected: string[] = []
    let upcomingOnly = false

    function toggleTag(tag: string) {
      selected = selected.includes(tag)
        ? selected.filter((each) => each !== tag)
        : [...selected, tag]
      handle.update()
    }

    return () => {
      const { drops, tags, preview } = handle.props

      const matching = drops.filter(
        (drop) =>
          (!upcomingOnly || drop.upcoming) &&
          (selected.length === 0 || drop.tags.some((tag) => selected.includes(tag))),
      )

      const published = matching.filter((drop) => !drop.upcoming)
      if (sort === 'oldest') published.reverse()
      const visible = [...matching.filter((drop) => drop.upcoming), ...published]

      return (
        <>
          <div class="controls">
            <button
              class="sort-btn"
              title="Change sort order"
              mix={on('click', () => {
                sort = sort === 'newest' ? 'oldest' : 'newest'
                handle.update()
              })}
            >
              {SORT_LABELS[sort]}
            </button>
            <button
              class="chip chip--upcoming"
              aria-pressed={upcomingOnly}
              mix={on('click', () => {
                upcomingOnly = !upcomingOnly
                handle.update()
              })}
            >
              Upcoming
            </button>
            {tags.map((tag) => (
              <button
                key={tag}
                class="chip"
                aria-pressed={selected.includes(tag)}
                mix={on('click', () => toggleTag(tag))}
              >
                {tag}
              </button>
            ))}
          </div>

          <div class="log">
            {visible.map((drop) => {
              const cells = (
                <>
                  <span class="log-row__kind">{drop.kind}</span>
                  <span class="log-row__title">{drop.title}</span>
                  <span class="log-row__tag">{drop.tags[0] ?? ''}</span>
                  <span class="log-row__len">{drop.upcoming ? 'Soon' : drop.readingTime}</span>
                </>
              )

              // Upcoming drops have nothing to open yet — `getDrop` 404s them in
              // production, so the row is inert rather than a broken promise.
              return drop.upcoming && !preview ? (
                <div key={drop.slug} class="log-row log-row--upcoming">
                  {cells}
                </div>
              ) : (
                <a
                  key={drop.slug}
                  class={drop.upcoming ? 'log-row log-row--upcoming' : 'log-row'}
                  href={drop.href}
                >
                  {cells}
                </a>
              )
            })}
            {visible.length === 0 ? (
              <div class="log-empty">Nothing filed under this yet — it's still on the bench.</div>
            ) : null}
          </div>
        </>
      )
    }
  },
)
