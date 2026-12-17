import { render } from 'preact'
import { act } from 'preact/test-utils'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { App } from '../src/app'
import type { Deck } from '../src/lib/decks'

describe('App', () => {
  let container: HTMLDivElement

  beforeEach(() => {
    localStorage.clear()
    container = document.createElement('div')
    document.body.appendChild(container)
    act(() => render(<App />, container))
  })

  afterEach(() => {
    act(() => render(null, container))
    container.remove()
  })

  const buttonWithText = (label: string) => {
    const found = [...container.querySelectorAll('button')].find((button) => button.textContent === label)
    if (!found) throw new Error(`No button with text "${label}"`)
    return found
  }

  const click = (label: string) => act(() => buttonWithText(label).click())

  const openMenu = () => act(() => container.querySelector<HTMLButtonElement>('.menu-button')!.click())

  const type = (placeholder: string, value: string, index = 0) => {
    const field = container.querySelectorAll<HTMLInputElement>(`input[placeholder="${placeholder}"]`)[index]
    act(() => {
      field.value = value
      field.dispatchEvent(new Event('input', { bubbles: true }))
    })
  }

  const isHome = () => container.textContent?.includes('Мои наборы')

  // Re-renders the app so that it loads the sets written to localStorage.
  const seedDecks = (decks: Deck[]) => {
    localStorage.setItem('hieroglyph-decks', JSON.stringify(decks))
    act(() => render(null, container))
    act(() => render(<App />, container))
  }

  it('shows the home screen with my sets above lesson sets and a closed menu', () => {
    const text = container.textContent!
    expect(isHome()).toBe(true)
    expect(text.indexOf('Мои наборы')).toBeLessThan(text.indexOf('Наборы с уроков'))
    expect(buttonWithText('Слова 1 урока 你好')).toBeTruthy()
    expect(container.querySelector('.drawer-open')).toBeNull()
  })

  it('opens the menu from the hamburger button', () => {
    openMenu()

    expect(container.querySelector('.drawer-open')).not.toBeNull()
    expect(buttonWithText('Создать свои карточки')).toBeTruthy()
  })

  it('opens the card editor from the menu, then saves the set and returns home', () => {
    openMenu()
    click('Создать свои карточки')

    expect(container.querySelector('input[placeholder="Название набора"]')).not.toBeNull()
    expect(buttonWithText('Добавить').disabled).toBe(true)
    type('Название набора', 'Мой набор')
    type('Слово в иероглифах', '猫')
    type('Перевод', 'кот')
    expect(buttonWithText('Добавить').disabled).toBe(false)
    click('Добавить')

    expect(isHome()).toBe(true)
    expect(JSON.parse(localStorage.getItem('hieroglyph-decks')!)).toHaveLength(1)
  })

  it('studies a saved set with cards and returns home', () => {
    seedDecks([{ id: 'mine', name: 'Мой набор', pairs: [{ word: '猫', translation: 'кот' }] }])
    click('Мой набор')
    click('Учить слова по карточкам')

    click('猫')
    expect(buttonWithText('кот')).toBeTruthy()
    click('Закончить')

    expect(isHome()).toBe(true)
  })

  it('adds an extra row to the set editor', () => {
    openMenu()
    click('Создать свои карточки')
    click('+')

    expect(container.querySelectorAll('input[placeholder="Перевод"]')).toHaveLength(4)
  })

  it('shows an empty message for lessons without words', () => {
    click('Слова 2 урока')

    expect(container.textContent).toContain('В этом наборе пока нет слов')
  })

  it('pages through long lists of sets', () => {
    seedDecks(
      Array.from({ length: 6 }, (_, index) => ({
        id: `mine-${index + 1}`,
        name: `Набор ${index + 1}`,
        pairs: [{ word: '猫', translation: 'кот' }],
      })),
    )

    expect(buttonWithText('Набор 5')).toBeTruthy()
    expect(() => buttonWithText('Набор 6')).toThrow()
    expect(container.textContent).toContain('1 / 2')

    click('Вперёд')
    expect(buttonWithText('Набор 6')).toBeTruthy()
    expect(() => buttonWithText('Набор 1')).toThrow()
    expect(container.textContent).toContain('2 / 2')

    click('Назад')
    expect(buttonWithText('Набор 1')).toBeTruthy()
  })

  it('matches words with translations, checks them, and returns home', () => {
    click('Слова 1 урока 你好')
    click('Сопоставить слово с его переводом')

    // Two wrong links and two correct ones.
    click('你好')
    click('спасибо')
    click('谢谢')
    click('привет')
    click('再见')
    click('до свидания')
    click('我')
    click('я')
    expect(container.querySelectorAll('.board-lines line')).toHaveLength(4)

    click('Проверить')

    expect(container.querySelectorAll('.is-correct')).toHaveLength(4)
    expect(container.querySelectorAll('.is-wrong')).toHaveLength(4)

    click('Выйти на главное меню')
    expect(isHome()).toBe(true)
  })
})
