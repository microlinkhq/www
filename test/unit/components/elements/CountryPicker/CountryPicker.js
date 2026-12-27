// @vitest-environment happy-dom
import React, { act, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeAll, beforeEach, expect, test, vi } from 'vitest'

import { CountryPicker } from '../../../../../src/components/elements/CountryPicker/CountryPicker'

let root
let container
let onChange

const Controlled = ({ initial, ...props }) => {
  const [value, setValue] = useState(initial)
  return (
    <CountryPicker
      label='Phone country'
      value={value}
      onChange={next => {
        onChange(next)
        setValue(next)
      }}
      {...props}
    />
  )
}

const mount = (initial = [], props) =>
  act(async () => root.render(<Controlled initial={initial} {...props} />))

const trigger = () => document.querySelector('[aria-haspopup="dialog"]')
const popup = () => document.querySelector('[role="dialog"]')
const search = () => document.querySelector('[aria-label="Search countries"]')
const rows = () => [...document.querySelectorAll('[role="option"]')]
const row = name => rows().find(node => node.textContent.startsWith(name))
const chosen = () =>
  [...document.querySelectorAll('[aria-label="Phone country, chosen"] li')].map(
    node => node.textContent
  )

const settled = check =>
  vi.waitFor(async () => {
    await act(async () => {})
    check()
  })

const click = (node, pointerType = 'mouse') =>
  act(async () => {
    const press = { bubbles: true, cancelable: true, button: 0, detail: 1 }
    node.dispatchEvent(
      new window.PointerEvent('pointerdown', { ...press, pointerType })
    )
    node.dispatchEvent(new window.MouseEvent('mousedown', press))
    node.focus()
    node.dispatchEvent(new window.MouseEvent('mouseup', press))
    node.dispatchEvent(new window.MouseEvent('click', press))
  })

const press = (node, key) =>
  act(async () =>
    node.dispatchEvent(
      new window.KeyboardEvent('keydown', {
        key,
        bubbles: true,
        cancelable: true
      })
    )
  )

const type = text =>
  act(async () => {
    const { set } = Object.getOwnPropertyDescriptor(
      window.HTMLInputElement.prototype,
      'value'
    )
    set.call(search(), text)
    search().dispatchEvent(
      new window.InputEvent('input', { bubbles: true, inputType: 'insertText' })
    )
  })

const open = async () => {
  await click(trigger())
  await settled(() => expect(document.activeElement).toBe(search()))
}

beforeAll(() =>
  import('../../../../../src/components/elements/CountryPicker/CountryList')
)

beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  onChange = vi.fn()
  container = document.body.appendChild(document.createElement('div'))
  root = createRoot(container)
})

afterEach(async () => {
  await act(async () => root.unmount())
  container.remove()
  vi.unstubAllGlobals()
})

test('is closed and asks for a country until one is chosen', async () => {
  await mount()
  expect(trigger().textContent).toBe('Phone country…')
  expect(trigger().getAttribute('aria-expanded')).toBe('false')
  expect(popup()).toBeNull()
  expect(trigger().hasAttribute('aria-controls')).toBe(false)
  expect(document.querySelectorAll('img')).toHaveLength(0)
  expect(document.querySelector('[role="list"]')).toBeNull()
})

test('opens on the search field, with a flag, a name and a calling code per row', async () => {
  await mount()
  await open()
  expect(trigger().getAttribute('aria-expanded')).toBe('true')
  expect(trigger().getAttribute('aria-controls')).toBe(popup().id)
  expect(trigger().getAttribute('aria-busy')).toBe('false')
  expect(popup().textContent).not.toContain('Remove one')
  expect(search().placeholder).toBe('e.g. United States…')
  expect(row('Spain').textContent).toBe('Spain+34')
  expect(row('Spain').querySelector('img').getAttribute('src')).toBe(
    '/images/flags/ES.svg'
  )
})

test.each([['touch'], ['pen']])(
  'a %s tap opens the list without raising the keyboard',
  async pointerType => {
    await mount()
    await click(trigger(), pointerType)
    await settled(() => expect(document.activeElement).toBe(popup()))
    await click(row('Spain'), pointerType)
    expect(onChange.mock.calls).toEqual([[['ES']]])
    expect(document.activeElement).not.toBe(search())
  }
)

test('a key press after a tap opens on the search field', async () => {
  await mount()
  await click(trigger(), 'touch')
  await settled(() => expect(document.activeElement).toBe(popup()))
  await press(popup(), 'Escape')
  await settled(() => expect(popup()).toBeNull())
  await press(trigger(), 'Enter')
  await act(async () => trigger().click())
  await settled(() => expect(document.activeElement).toBe(search()))
})

test('searches, and says so when nothing matches', async () => {
  await mount()
  await open()
  await type('aland i')
  expect(rows().map(node => node.textContent)).toEqual(['Åland Islands+358'])
  await type('atlantis')
  expect(rows()).toEqual([])
  expect(popup().textContent).toContain('No country matches “atlantis”')
})

test('keeps the countries in the order they were chosen', async () => {
  await mount()
  await open()
  await click(row('Spain'))
  await click(row('Albania'))
  expect(onChange.mock.calls).toEqual([[['ES']], [['ES', 'AL']]])
  expect(chosen()).toEqual(['Spain', 'Albania'])
  expect(row('Spain').getAttribute('aria-selected')).toBe('true')
  expect(row('France').getAttribute('aria-selected')).toBe('false')
})

test('chooses a match with the keyboard', async () => {
  await mount()
  await open()
  await type('+34')
  await press(search(), 'Enter')
  expect(onChange.mock.calls).toEqual([[['ES']]])
})

test('choosing a chosen country again takes it out', async () => {
  await mount(['ES', 'FR'])
  await open()
  await click(row('Spain'))
  expect(chosen()).toEqual(['France'])
})

test('stops at the limit until one is removed', async () => {
  await mount(['US', 'GB', 'ES', 'FR'])
  await open()
  await click(row('Germany'))
  expect(trigger().textContent).toContain('5 of 5 chosen')
  expect(popup().textContent).toContain('5 chosen. Remove one to add another.')
  expect(row('Italy').getAttribute('aria-disabled')).toBe('true')
  await click(row('Italy'))
  expect(onChange).toHaveBeenCalledTimes(1)
  await click(row('Spain'))
  await click(row('Italy'))
  expect(onChange).toHaveBeenLastCalledWith(['US', 'GB', 'FR', 'DE', 'IT'])
})

test('removes one country, keeps the others in order and returns to the field', async () => {
  await mount(['US', 'GB', 'ES'])
  await click(document.querySelector('[aria-label="Remove United Kingdom"]'))
  expect(onChange.mock.calls).toEqual([[['US', 'ES']]])
  expect(chosen()).toEqual(['United States', 'Spain'])
  expect(document.activeElement).toBe(trigger())
  expect(popup()).toBeNull()
})

test('Escape closes it and returns to the field', async () => {
  await mount()
  await open()
  await press(search(), 'Escape')
  await settled(() => expect(popup()).toBeNull())
  expect(document.activeElement).toBe(trigger())
  expect(trigger().getAttribute('aria-expanded')).toBe('false')
})

test('Escape returns to a field that never had the focus', async () => {
  await mount()
  await act(async () => trigger().click())
  await settled(() => expect(document.activeElement).toBe(search()))
  await press(search(), 'Escape')
  await settled(() => expect(document.activeElement).toBe(trigger()))
})

test('Escape pressed on the field closes it', async () => {
  await mount()
  await open()
  await press(trigger(), 'Escape')
  await settled(() => expect(popup()).toBeNull())
})

test('pressing outside closes it', async () => {
  await mount()
  await open()
  await click(document.body)
  await settled(() => expect(popup()).toBeNull())
})

test('pressing the list returns to the search field', async () => {
  await mount()
  await open()
  await act(async () => popup().focus())
  expect(document.activeElement).toBe(search())
})

test('pressing the field again closes it', async () => {
  await mount()
  await open()
  await click(trigger())
  await settled(() => expect(popup()).toBeNull())
})

test('opens empty after a search', async () => {
  await mount()
  await open()
  await type('spain')
  await press(search(), 'Escape')
  await settled(() => expect(popup()).toBeNull())
  await open()
  expect(search().value).toBe('')
  expect(rows().length).toBeGreaterThan(200)
})

test('the field says what is chosen', async () => {
  await mount(['ES', 'FR'], { 'aria-describedby': 'hint' })
  expect(trigger().textContent).toBe(
    'Phone country: Spain, France. Add a country…'
  )
  expect(trigger().getAttribute('aria-describedby')).toBe('hint')
})
