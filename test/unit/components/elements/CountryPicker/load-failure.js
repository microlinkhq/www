// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, expect, test, vi } from 'vitest'

import { CountryPicker } from '../../../../../src/components/elements/CountryPicker/CountryPicker'

vi.mock(
  '../../../../../src/components/elements/CountryPicker/CountryList',
  () => ({
    get CountryList () {
      if (globalThis.__isOffline) throw new Error('offline')
      return ({ isOpen }) => isOpen && <p>the list</p>
    }
  })
)

afterEach(() => {
  delete globalThis.__isOffline
  vi.unstubAllGlobals()
})

test('says that the list did not load and tries again on every press', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  globalThis.__isOffline = true
  const container = document.body.appendChild(document.createElement('div'))
  const root = createRoot(container)
  await act(async () =>
    root.render(<CountryPicker value={[]} onChange={() => {}} />)
  )
  const trigger = container.querySelector('[aria-haspopup]')
  await act(async () => trigger.click())
  const alert = () => container.querySelector('[role="alert"]')?.textContent
  expect(alert()).toContain('didn’t load')
  act(() => trigger.click())
  expect(alert()).toBeUndefined()
  expect(trigger.getAttribute('aria-busy')).toBe('true')
  await vi.waitFor(async () => {
    await act(async () => {})
    expect(alert()).toContain('didn’t load')
  })
  expect(trigger.getAttribute('aria-busy')).toBe('false')
  globalThis.__isOffline = false
  await act(async () => trigger.click())
  expect(alert()).toBeUndefined()
  expect(container.textContent).toContain('the list')
  await act(async () => root.unmount())
  container.remove()
})
