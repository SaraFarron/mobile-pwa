import { useState } from 'preact/hooks'
import type { Deck } from '../lib/decks'

const PAGE_SIZE = 5

interface DeckListProps {
  decks: Deck[]
  emptyText: string
  label: (deck: Deck) => string
  onSelect: (deck: Deck) => void
}

export function DeckList({ decks, emptyText, label, onSelect }: DeckListProps) {
  const [page, setPage] = useState(0)

  if (decks.length === 0) {
    return <p class="muted">{emptyText}</p>
  }

  const pageCount = Math.ceil(decks.length / PAGE_SIZE)
  // The list can shrink after a set is added, so keep the page inside the range.
  const current = Math.min(page, pageCount - 1)
  const visible = decks.slice(current * PAGE_SIZE, (current + 1) * PAGE_SIZE)

  return (
    <div class="stack">
      {visible.map((deck) => (
        <button key={deck.id} type="button" class="tile tile-action" onClick={() => onSelect(deck)}>
          {label(deck)}
        </button>
      ))}
      {pageCount > 1 && (
        <div class="pager">
          <button
            type="button"
            class="tile tile-action pager-button"
            disabled={current === 0}
            onClick={() => setPage(current - 1)}
          >
            Назад
          </button>
          <span class="pager-status">{`${current + 1} / ${pageCount}`}</span>
          <button
            type="button"
            class="tile tile-action pager-button"
            disabled={current === pageCount - 1}
            onClick={() => setPage(current + 1)}
          >
            Вперёд
          </button>
        </div>
      )}
    </div>
  )
}
