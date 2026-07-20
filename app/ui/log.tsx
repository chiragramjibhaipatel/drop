import { clientEntry, on, type Handle } from 'remix/ui'

import type { Drop } from '../../content/drops.ts'

type LogProps = {
  drops: Drop[]
  tags: string[]
}

const SORT_LABELS = { newest: 'Newest ↓', oldest: 'Oldest ↑' } as const
type Sort = keyof typeof SORT_LABELS

/**
 * The log renders fully on the server; sorting and filtering are the only
 * things that need the browser. Drops arrive newest-first from `listDrops`.
 */
export const Log = clientEntry(
  import.meta.url,
  function Log(handle: Handle<LogProps>) {
    let sort: Sort = 'newest'
    let selected: string[] = []

    function toggleTag(tag: string) {
      selected = selected.includes(tag)
        ? selected.filter((each) => each !== tag)
        : [...selected, tag]
      handle.update()
    }

    return () => {
      const { drops, tags } = handle.props

      const visible = (
        selected.length === 0
          ? drops
          : drops.filter((drop) => drop.tags.some((tag) => selected.includes(tag)))
      ).slice()

      if (sort === 'oldest') visible.reverse()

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
            {visible.map((drop) => (
              <a key={drop.slug} class="log-row" href={drop.href}>
                <span class="log-row__kind">{drop.kind}</span>
                <span class="log-row__title">{drop.title}</span>
                <span class="log-row__tag">{drop.tags[0] ?? ''}</span>
                <span class="log-row__len">{drop.readingTime}</span>
              </a>
            ))}
            {visible.length === 0 ? (
              <div class="log-empty">Nothing filed under this yet — it's on the bench above.</div>
            ) : null}
          </div>
        </>
      )
    }
  },
)
