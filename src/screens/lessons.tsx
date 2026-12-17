import type { Deck } from '../lib/decks'

interface LessonsScreenProps {
  lessons: Deck[]
  onSelect: (deck: Deck) => void
}

export function LessonsScreen({ lessons, onSelect }: LessonsScreenProps) {
  return (
    <div class="stack">
      {lessons.map((lesson) => {
        const sample = lesson.pairs[0]?.word
        return (
          <button key={lesson.id} type="button" class="tile tile-action" onClick={() => onSelect(lesson)}>
            {sample ? `${lesson.name} ${sample}` : lesson.name}
          </button>
        )
      })}
    </div>
  )
}
