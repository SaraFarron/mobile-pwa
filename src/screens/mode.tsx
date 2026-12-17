import type { Deck } from '../lib/decks'

interface ModeScreenProps {
  deck: Deck
  onCards: () => void
  onMatch: () => void
}

export function ModeScreen({ deck, onCards, onMatch }: ModeScreenProps) {
  if (deck.pairs.length === 0) {
    return <p class="muted">В этом наборе пока нет слов</p>
  }

  return (
    <div class="stack">
      <button type="button" class="tile tile-action" onClick={onCards}>
        Учить слова по карточкам
      </button>
      <button type="button" class="tile tile-action" onClick={onMatch}>
        Сопоставить слово с его переводом
      </button>
    </div>
  )
}
