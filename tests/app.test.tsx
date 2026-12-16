import { render } from 'preact'
import { act } from 'preact/test-utils'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { App } from '../src/app'

describe('App counter', () => {
  let container: HTMLDivElement

  beforeEach(() => {
    container = document.createElement('div')
    document.body.appendChild(container)
    act(() => render(<App />, container))
  })

  afterEach(() => {
    act(() => render(null, container))
    container.remove()
  })

  const counterValue = () => container.querySelector('.counter-value')?.textContent
  const incrementButton = () => container.querySelector('button') as HTMLButtonElement

  it('shows zero initially', () => {
    expect(counterValue()).toBe('0')
  })

  it('increments by one when the button is clicked', () => {
    act(() => incrementButton().click())

    expect(counterValue()).toBe('1')
  })

  it('increments correctly over multiple clicks', () => {
    act(() => incrementButton().click())
    act(() => incrementButton().click())
    act(() => incrementButton().click())

    expect(counterValue()).toBe('3')
  })
})
