import React, { act } from 'react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import { ApiFooter } from '../../../../../src/components/patterns/BrowserToolbar/ApiFooter'
import { mountInFakeDom } from '../../../../utils/fake-dom'

const COPIED_FEEDBACK_MS = 1500
const API_URL = 'https://api.microlink.io?url=https%3A%2F%2Fexample.com'

vi.mock('helpers/copy-text', () => ({
  copyText: (...args) => globalThis.__copyText(...args)
}))
vi.mock('helpers/gtag', () => ({ trackEvent: () => {} }))

let page

const copy = () =>
  act(async () =>
    page.props(page.byLabel('Copy API URL')).onClick({ target: null })
  )

beforeEach(() => vi.useFakeTimers())

afterEach(async () => {
  await page.unmount()
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('ApiFooter', () => {
  test('a copy confirms, then goes back to the copy button', async () => {
    const copyText = vi.fn(async () => true)
    vi.stubGlobal('__copyText', copyText)
    page = await mountInFakeDom(<ApiFooter apiUrl={API_URL} product='pdf' />)
    expect(page.text()).toContain(API_URL)
    await copy()
    expect(copyText).toHaveBeenCalledWith(API_URL)
    expect(page.byLabel('Copied!')).toBeDefined()
    await page.wait(COPIED_FEEDBACK_MS)
    expect(page.byLabel('Copied!')).toBeUndefined()
    expect(page.byLabel('Copy API URL')).toBeDefined()
  })

  test('leaving the page right after a copy leaves no timer behind', async () => {
    vi.stubGlobal('__copyText', async () => true)
    page = await mountInFakeDom(<ApiFooter apiUrl={API_URL} product='pdf' />)
    await copy()
    await page.unmount()
    expect(vi.getTimerCount()).toBe(0)
  })

  test('a copy that fails does not claim it copied', async () => {
    vi.stubGlobal('__copyText', async () => false)
    page = await mountInFakeDom(<ApiFooter apiUrl={API_URL} product='pdf' />)
    await copy()
    expect(page.byLabel('Copied!')).toBeUndefined()
  })
})
