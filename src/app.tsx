import { useState } from 'preact/hooks'
import { Layout, type MenuItem } from './components/layout'
import { LESSONS } from './data/lessons'
import { type Deck, loadDecks, saveDecks } from './lib/decks'
import { CardsScreen } from './screens/cards'
import { CreateScreen } from './screens/create'
import { EditorScreen } from './screens/editor'
import { HomeScreen } from './screens/home'
import { LessonsScreen } from './screens/lessons'
import { MatchScreen } from './screens/match'
import { ModeScreen } from './screens/mode'

type Screen =
  | { name: 'home' }
  | { name: 'create' }
  | { name: 'editor' }
  | { name: 'lessons' }
  | { name: 'mode'; deck: Deck }
  | { name: 'cards'; deck: Deck }
  | { name: 'match'; deck: Deck }

export function App() {
  const [decks, setDecks] = useState<Deck[]>(loadDecks)
  const [screen, setScreen] = useState<Screen>({ name: 'home' })
  const [menuOpen, setMenuOpen] = useState(false)

  const show = (next: Screen) => {
    setScreen(next)
    setMenuOpen(false)
  }

  const addDeck = (deck: Deck) => {
    const next = [...decks, deck]
    setDecks(next)
    saveDecks(next)
  }

  const goHome = () => show({ name: 'home' })
  const openMode = (deck: Deck) => show({ name: 'mode', deck })

  const menuItems: MenuItem[] = [
    { label: 'Создать свои карточки', onSelect: () => show({ name: 'create' }) },
    { label: 'Учить карточки с уроков', onSelect: () => show({ name: 'lessons' }) },
  ]

  function renderScreen() {
    switch (screen.name) {
      case 'home':
        return <HomeScreen />
      case 'create':
        return (
          <CreateScreen decks={decks} onNewDeck={() => show({ name: 'editor' })} onSelectDeck={openMode} />
        )
      case 'editor':
        return (
          <EditorScreen
            onSave={(deck) => {
              addDeck(deck)
              show({ name: 'create' })
            }}
          />
        )
      case 'lessons':
        return <LessonsScreen lessons={LESSONS} onSelect={openMode} />
      case 'mode':
        return (
          <ModeScreen
            deck={screen.deck}
            onCards={() => show({ name: 'cards', deck: screen.deck })}
            onMatch={() => show({ name: 'match', deck: screen.deck })}
          />
        )
      case 'cards':
        return <CardsScreen deck={screen.deck} onFinish={goHome} />
      case 'match':
        return <MatchScreen deck={screen.deck} onExit={goHome} />
    }
  }

  return (
    <Layout menuOpen={menuOpen} menuItems={menuItems} onMenuToggle={() => setMenuOpen(!menuOpen)}>
      {renderScreen()}
    </Layout>
  )
}
