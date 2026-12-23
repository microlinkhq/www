import React from 'react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import { useErrorModalFocus } from '../../../../src/components/hook/use-error-modal-focus'
import { mountInFakeDom } from '../../../utils/fake-dom'

const focusable = (name, disabled = false) => ({
  name,
  disabled,
  focus () {
    document.activeElement = this
  }
})

const Harness = props => {
  useErrorModalFocus(props)
  return null
}

let page
let opener
let items
let modal
let setError
let errorModalRef

const open = async (error = 'Request failed') => {
  page = await mountInFakeDom(<Harness />)
  page.document.activeElement = opener
  await show(error)
}

const show = error =>
  page.rerender(
    <Harness error={error} setError={setError} errorModalRef={errorModalRef} />
  )

const keydown = async (key, event) => {
  const preventDefault = vi.fn()
  await page.run(() =>
    page.document.listeners
      .filter(([type]) => type === 'keydown')
      .forEach(([, listener]) => listener({ key, preventDefault, ...event }))
  )
  return preventDefault
}

const focused = () => page.document.activeElement?.name

beforeEach(() => {
  opener = focusable('opener')
  items = [
    focusable('skipped', true),
    focusable('first'),
    focusable('middle'),
    focusable('last')
  ]
  modal = {
    ...focusable('modal'),
    querySelectorAll: () => items,
    contains: element => element === modal || items.includes(element)
  }
  setError = vi.fn()
  errorModalRef = { current: modal }
})

afterEach(async () => {
  await page.unmount()
  vi.unstubAllGlobals()
})

describe('useErrorModalFocus', () => {
  test('focuses the first enabled control when the error opens', async () => {
    await open()
    expect(focused()).toBe('first')
  })

  test('Tab on the last control wraps to the first', async () => {
    await open()
    items[3].focus()
    const preventDefault = await keydown('Tab')
    expect(focused()).toBe('first')
    expect(preventDefault).toHaveBeenCalled()
  })

  test('Shift+Tab on the first control wraps to the last', async () => {
    await open()
    const preventDefault = await keydown('Tab', { shiftKey: true })
    expect(focused()).toBe('last')
    expect(preventDefault).toHaveBeenCalled()
  })

  test.each([
    ['Tab', false],
    ['Shift+Tab', true]
  ])('%s between the ends is left to the browser', async (_, shiftKey) => {
    await open()
    items[2].focus()
    const preventDefault = await keydown('Tab', { shiftKey })
    expect(focused()).toBe('middle')
    expect(preventDefault).not.toHaveBeenCalled()
  })

  test('Tab from outside the dialog comes back to the first control', async () => {
    await open()
    opener.focus()
    await keydown('Tab')
    expect(focused()).toBe('first')
  })

  test('a dialog with nothing to focus keeps the focus on itself', async () => {
    items = []
    await open()
    const preventDefault = await keydown('Tab')
    expect(focused()).toBe('modal')
    expect(preventDefault).toHaveBeenCalled()
  })

  test('Escape closes the error', async () => {
    await open()
    await keydown('Escape')
    expect(setError).toHaveBeenCalledWith(null)
  })

  test('closing returns focus and stops listening', async () => {
    await open()
    await show(null)
    expect(focused()).toBe('opener')
    expect(page.document.listeners.map(([type]) => type)).not.toContain(
      'keydown'
    )
  })

  test('does nothing while there is no error', async () => {
    await open(null)
    expect(focused()).toBe('opener')
  })
})
