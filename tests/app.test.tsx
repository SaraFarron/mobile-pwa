import { render } from 'preact'
import { act } from 'preact/test-utils'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { App } from '../src/app'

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

  const isWelcome = () => container.textContent?.includes('欢迎光临')

  it('shows the welcome screen with a closed menu', () => {
    expect(isWelcome()).toBe(true)
    expect(container.querySelector('.drawer-open')).toBeNull()
  })

  it('opens the menu from the hamburger button', () => {
    openMenu()

    expect(container.querySelector('.drawer-open')).not.toBeNull()
    expect(buttonWithText('Создать свои карточки')).toBeTruthy()
    expect(buttonWithText('Учить карточки с уроков')).toBeTruthy()
  })

  it('creates a card set, saves it, and studies it with cards', () => {
    openMenu()
    click('Создать свои карточки')
    click('+ Карточки')

    expect(buttonWithText('Добавить').disabled).toBe(true)
    type('Название набора', 'Мой набор')
    type('Слово в иероглифах', '猫')
    type('Перевод', 'кот')
    expect(buttonWithText('Добавить').disabled).toBe(false)
    click('Добавить')

    expect(JSON.parse(localStorage.getItem('hieroglyph-decks')!)).toHaveLength(1)
    click('Мой набор')
    click('Учить слова по карточкам')

    click('猫')
    expect(buttonWithText('кот')).toBeTruthy()
    click('Закончить')

    expect(isWelcome()).toBe(true)
  })

  it('adds an extra row to the set editor', () => {
    openMenu()
    click('Создать свои карточки')
    click('+ Карточки')
    click('+')

    expect(container.querySelectorAll('input[placeholder="Перевод"]')).toHaveLength(4)
  })

  it('shows an empty message for lessons without words', () => {
    openMenu()
    click('Учить карточки с уроков')
    click('Слова 2 урока')

    expect(container.textContent).toContain('В этом наборе пока нет слов')
  })

  it('matches words with translations, checks them, and returns to the welcome screen', () => {
    openMenu()
    click('Учить карточки с уроков')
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
    expect(isWelcome()).toBe(true)
  })
})
