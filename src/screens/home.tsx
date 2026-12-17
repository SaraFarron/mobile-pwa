import { DeckList } from '../components/deck-list'
import type { Deck } from '../lib/decks'

interface HomeScreenProps {
  decks: Deck[]
  lessons: Deck[]
  onSelect: (deck: Deck) => void
}

const lessonLabel = (lesson: Deck) => {
  const sample = lesson.pairs[0]?.word
  return sample ? `${lesson.name} ${sample}` : lesson.name
}

export function HomeScreen({ decks, lessons, onSelect }: HomeScreenProps) {
  return (
    <div class="stack">
      <h2 class="section-title">Мои наборы</h2>
      <DeckList decks={decks} emptyText="Своих наборов пока нет" label={(deck) => deck.name} onSelect={onSelect} />
      <h2 class="section-title">Наборы с уроков</h2>
      <DeckList decks={lessons} emptyText="Наборов с уроков пока нет" label={lessonLabel} onSelect={onSelect} />
    </div>
  )
}
