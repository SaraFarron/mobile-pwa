import { useState } from 'preact/hooks'
import type { Deck } from '../lib/decks'

interface MatchScreenProps {
  deck: Deck
  onExit: () => void
}

interface Link {
  word: number
  translation: number
}

// Rem units. Board rows are absolutely positioned, so the line endpoints are computed from the same numbers.
const ROW_HEIGHT = 3.5
const ITEM_HEIGHT = 2.75

function shuffle(length: number): number[] {
  const order = Array.from({ length }, (_, index) => index)
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    const temp = order[i]
    order[i] = order[j]
    order[j] = temp
  }
  return order
}

function rowCenter(row: number, count: number) {
  return `${((row * ROW_HEIGHT + ITEM_HEIGHT / 2) / (count * ROW_HEIGHT)) * 100}%`
}

function resultClass(link: Link | undefined, checked: boolean) {
  if (!checked) return ''
  return link && link.word === link.translation ? 'is-correct' : 'is-wrong'
}

// Pair indexes match: word i belongs with translation i.
export function MatchScreen({ deck, onExit }: MatchScreenProps) {
  const count = deck.pairs.length
  const [wordOrder] = useState(() => shuffle(count))
  const [translationOrder] = useState(() => shuffle(count))
  const [selectedWord, setSelectedWord] = useState<number | null>(null)
  const [links, setLinks] = useState<Link[]>([])
  const [checked, setChecked] = useState(false)

  const tapWord = (word: number) => {
    if (checked) return
    if (links.some((link) => link.word === word)) {
      setLinks(links.filter((link) => link.word !== word))
    } else {
      setSelectedWord(selectedWord === word ? null : word)
    }
  }

  const tapTranslation = (translation: number) => {
    if (checked) return
    if (links.some((link) => link.translation === translation)) {
      setLinks(links.filter((link) => link.translation !== translation))
    } else if (selectedWord !== null) {
      setLinks([...links, { word: selectedWord, translation }])
      setSelectedWord(null)
    }
  }

  const check = () => {
    setSelectedWord(null)
    setChecked(true)
  }

  return (
    <div class="stack">
      <div class="board" style={{ height: `${count * ROW_HEIGHT}rem` }}>
        <svg class="board-lines" aria-hidden="true">
          {links.map((link) => (
            <line
              key={link.word}
              x1="40%"
              y1={rowCenter(wordOrder.indexOf(link.word), count)}
              x2="60%"
              y2={rowCenter(translationOrder.indexOf(link.translation), count)}
            />
          ))}
        </svg>
        {wordOrder.map((word, row) => {
          const link = links.find((item) => item.word === word)
          const classes = [
            'tile tile-action board-item board-left',
            selectedWord === word && 'is-selected',
            resultClass(link, checked),
          ]
          return (
            <button
              key={word}
              type="button"
              class={classes.filter(Boolean).join(' ')}
              style={{ top: `${row * ROW_HEIGHT}rem` }}
              onClick={() => tapWord(word)}
            >
              {deck.pairs[word].word}
            </button>
          )
        })}
        {translationOrder.map((translation, row) => {
          const link = links.find((item) => item.translation === translation)
          const classes = ['tile tile-action board-item board-right', resultClass(link, checked)]
          return (
            <button
              key={translation}
              type="button"
              class={classes.filter(Boolean).join(' ')}
              style={{ top: `${row * ROW_HEIGHT}rem` }}
              onClick={() => tapTranslation(translation)}
            >
              {deck.pairs[translation].translation}
            </button>
          )
        })}
      </div>
      <div class={checked ? 'footer footer-center' : 'footer'}>
        {checked ? (
          <button type="button" class="tile tile-action footer-button" onClick={onExit}>
            Выйти на главное меню
          </button>
        ) : (
          <button type="button" class="tile tile-action footer-button" onClick={check}>
            Проверить
          </button>
        )}
      </div>
    </div>
  )
}
