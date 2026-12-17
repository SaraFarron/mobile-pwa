import { useState } from 'preact/hooks'
import { createId, type Deck } from '../lib/decks'

interface Row {
  word: string
  translation: string
}

const EMPTY_ROW: Row = { word: '', translation: '' }

interface EditorScreenProps {
  onSave: (deck: Deck) => void
}

export function EditorScreen({ onSave }: EditorScreenProps) {
  const [name, setName] = useState('')
  const [rows, setRows] = useState<Row[]>([EMPTY_ROW, EMPTY_ROW, EMPTY_ROW])

  const updateRow = (index: number, field: keyof Row, value: string) => {
    setRows((current) => current.map((row, i) => (i === index ? { ...row, [field]: value } : row)))
  }

  const pairs = rows
    .map((row) => ({ word: row.word.trim(), translation: row.translation.trim() }))
    .filter((pair) => pair.word && pair.translation)
  const canSave = name.trim() !== '' && pairs.length > 0

  return (
    <div class="stack">
      <input
        class="field"
        placeholder="Название набора"
        value={name}
        onInput={(event) => setName(event.currentTarget.value)}
      />
      {rows.map((row, index) => (
        <div key={index} class="pair-row">
          <input
            class="field"
            placeholder="Слово в иероглифах"
            value={row.word}
            onInput={(event) => updateRow(index, 'word', event.currentTarget.value)}
          />
          <input
            class="field"
            placeholder="Перевод"
            value={row.translation}
            onInput={(event) => updateRow(index, 'translation', event.currentTarget.value)}
          />
        </div>
      ))}
      <button
        type="button"
        class="tile tile-action add-row"
        aria-label="Добавить строку"
        onClick={() => setRows((current) => [...current, EMPTY_ROW])}
      >
        +
      </button>
      <div class="footer">
        <button
          type="button"
          class="tile tile-action footer-button"
          disabled={!canSave}
          onClick={() => onSave({ id: createId(), name: name.trim(), pairs })}
        >
          Добавить
        </button>
      </div>
    </div>
  )
}
