import { useState } from 'preact/hooks'
import type { Deck } from '../lib/decks'

interface CardsScreenProps {
  deck: Deck
  onFinish: () => void
}

export function CardsScreen({ deck, onFinish }: CardsScreenProps) {
  const [index, setIndex] = useState(0)
  const [revealed, setRevealed] = useState(false)
  const { word, translation } = deck.pairs[index]
  const isLast = index === deck.pairs.length - 1

  const next = () => {
    if (isLast) {
      onFinish()
      return
    }
    setIndex(index + 1)
    setRevealed(false)
  }

  return (
    <div class="stack">
      <button type="button" class="tile tile-action card" onClick={() => setRevealed(true)}>
        {revealed ? translation : word}
      </button>
      {revealed && (
        <div class="footer">
          <button type="button" class="tile tile-action footer-button" onClick={next}>
            {isLast ? 'Закончить' : 'Дальше'}
          </button>
        </div>
      )}
    </div>
  )
}
