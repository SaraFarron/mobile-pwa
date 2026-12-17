import type { Deck } from '../lib/decks'

interface CreateScreenProps {
  decks: Deck[]
  onNewDeck: () => void
  onSelectDeck: (deck: Deck) => void
}

export function CreateScreen({ decks, onNewDeck, onSelectDeck }: CreateScreenProps) {
  return (
    <div class="stack">
      <button type="button" class="tile tile-action" onClick={onNewDeck}>
        + Карточки
      </button>
      {decks.length === 0 && <p class="muted">Своих наборов пока нет</p>}
      {decks.map((deck) => (
        <button key={deck.id} type="button" class="tile tile-action" onClick={() => onSelectDeck(deck)}>
          {deck.name}
        </button>
      ))}
    </div>
  )
}
