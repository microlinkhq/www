// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'

import { CountryPicker } from '../../../../../src/components/elements/CountryPicker/CountryPicker'

vi.mock(
  '../../../../../src/components/elements/CountryPicker/CountryList',
  () => ({
    get CountryList () {
      if (globalThis.__isOffline) {
        globalThis.__failedLoad()
        throw new Error('offline')
      }
      return ({ isOpen }) => <p>{isOpen ? 'the list' : 'loaded'}</p>
    }
  })
)

let root
let container

beforeEach(async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  vi.stubGlobal('__failedLoad', vi.fn())
  container = document.body.appendChild(document.createElement('div'))
  root = createRoot(container)
  await act(async () =>
    root.render(<CountryPicker value={[]} onChange={() => {}} />)
  )
})

const trigger = () => container.querySelector('[aria-haspopup]')
const alert = () => container.querySelector('[role="alert"]')?.textContent
const settled = check =>
  vi.waitFor(async () => {
    await act(async () => {})
    check()
  })

afterEach(async () => {
  await act(async () => root.unmount())
  container.remove()
  delete globalThis.__isOffline
  vi.unstubAllGlobals()
})

test('says that the list did not load and tries again on every press', async () => {
  globalThis.__isOffline = true
  await act(async () => trigger().click())
  await settled(() => expect(alert()).toContain('didn’t load'))
  expect(trigger().getAttribute('aria-expanded')).toBe('false')
  act(() => trigger().click())
  expect(alert()).toBeUndefined()
  expect(trigger().getAttribute('aria-busy')).toBe('true')
  await settled(() => expect(alert()).toContain('didn’t load'))
  expect(trigger().getAttribute('aria-busy')).toBe('false')
  globalThis.__isOffline = false
  await act(async () => trigger().click())
  await settled(() => expect(container.textContent).toContain('the list'))
  expect(alert()).toBeUndefined()
})

const reachFor = {
  pointing: () =>
    trigger().dispatchEvent(
      new window.PointerEvent('pointerover', { bubbles: true })
    ),
  focusing: () => trigger().focus()
}

test.each(Object.keys(reachFor))(
  '%s at the field loads the list, and a failure stays quiet',
  async way => {
    globalThis.__isOffline = true
    act(() => reachFor[way]())
    expect(trigger().getAttribute('aria-busy')).toBe('false')
    await settled(() => expect(globalThis.__failedLoad).toHaveBeenCalled())
    await act(async () => {})
    expect(alert()).toBeUndefined()
    globalThis.__isOffline = false
    act(() => trigger().blur())
    await act(async () => reachFor[way]())
    await settled(() => expect(container.textContent).toContain('loaded'))
  }
)

const press = key =>
  trigger().dispatchEvent(
    new window.KeyboardEvent('keydown', { key, bubbles: true })
  )

const leave = {
  Escape: () => press('Escape'),
  'leaving the field': () => trigger().blur()
}

test.each(Object.keys(leave))(
  '%s while the list loads cancels the opening, and the next press opens it',
  async way => {
    act(() => trigger().click())
    expect(document.activeElement).toBe(trigger())
    expect(trigger().getAttribute('aria-busy')).toBe('true')
    act(() => leave[way]())
    expect(trigger().getAttribute('aria-busy')).toBe('false')
    await settled(() => expect(container.textContent).toContain('loaded'))
    act(() => trigger().click())
    expect(container.textContent).toContain('the list')
  }
)

test('any other key leaves the opening alone', async () => {
  act(() => trigger().click())
  act(() => press('Shift'))
  await settled(() => expect(container.textContent).toContain('the list'))
})

test('leaving the field for an open list keeps it open', async () => {
  await act(async () => trigger().focus())
  await settled(() => expect(container.textContent).toContain('loaded'))
  act(() => trigger().click())
  act(() => trigger().blur())
  expect(container.textContent).toContain('the list')
})
