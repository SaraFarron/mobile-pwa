export interface Pair {
  word: string
  translation: string
}

export interface Deck {
  id: string
  name: string
  pairs: Pair[]
}

const STORAGE_KEY = 'hieroglyph-decks'

export function loadDecks(): Deck[] {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]') as Deck[]
  } catch {
    return []
  }
}

export function saveDecks(decks: Deck[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(decks))
}

// crypto.randomUUID is missing on plain-HTTP LAN origins, which the README asks you to test on.
export function createId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2)
}
