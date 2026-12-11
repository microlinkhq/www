import React, { act } from 'react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import { TabActions } from '../../../../../src/components/patterns/BrowserToolbar/TabActions'
import { mountInFakeDom } from '../../../../utils/fake-dom'

const COPIED_FEEDBACK_MS = 1500
const API_URL = 'https://api.microlink.io?url=https%3A%2F%2Fexample.com'
const QUERY = "await mql('https://example.com')"
const CURL = 'curl https://api.microlink.io'

vi.mock('helpers/copy-text', () => ({
  copyText: (...args) => globalThis.__copyText(...args)
}))
vi.mock('helpers/gtag', () => ({ trackEvent: () => {} }))

let page

const mount = (props, window) =>
  mountInFakeDom(
    <TabActions
      activeTab='browser'
      apiUrl={API_URL}
      content={{ snippets: { cURL: CURL, JavaScript: QUERY } }}
      {...props}
    />,
    { window }
  )

const click = label =>
  act(async () => page.props(page.byLabel(label)).onClick({ target: null }))

beforeEach(() => vi.useFakeTimers())

afterEach(async () => {
  await page.unmount()
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('TabActions', () => {
  test('the globe opens the API request in a new tab on click only', async () => {
    vi.stubGlobal('__copyText', async () => true)
    const open = vi.fn()
    page = await mount({}, { open })
    const globe = page.byLabel('Open API request in a new tab')
    expect(page.props(globe).href).toBeUndefined()
    expect(open).not.toHaveBeenCalled()
    await click('Open API request in a new tab')
    expect(open).toHaveBeenCalledWith(API_URL, '_blank', 'noopener,noreferrer')
  })

  test('copy takes what the active tab shows, then confirms', async () => {
    const copyText = vi.fn(async () => true)
    vi.stubGlobal('__copyText', copyText)
    page = await mount({ activeTab: 'code' })
    await click('Copy code')
    expect(copyText).toHaveBeenCalledWith(QUERY)
    expect(page.byLabel('Copied!')).toBeDefined()
    await page.wait(COPIED_FEEDBACK_MS)
    expect(page.byLabel('Copy code')).toBeDefined()
  })

  test('on the code tab copy takes the language picked in the Code view', async () => {
    const copyText = vi.fn(async () => true)
    vi.stubGlobal('__copyText', copyText)
    page = await mount({ activeTab: 'code' })
    await click('Copy code')
    expect(copyText).toHaveBeenCalledWith(QUERY)
  })

  test('on the browser tab copy takes the API URL', async () => {
    const copyText = vi.fn(async () => true)
    vi.stubGlobal('__copyText', copyText)
    page = await mount()
    await click('Copy API URL')
    expect(copyText).toHaveBeenCalledWith(API_URL)
  })

  test('a tab with nothing to copy yet shows no copy button', async () => {
    vi.stubGlobal('__copyText', async () => true)
    page = await mount({ activeTab: 'response' })
    expect(page.byLabel('Copy response')).toBeUndefined()
    expect(page.byLabel('Open API request in a new tab')).toBeDefined()
  })

  test('a failed copy does not claim it copied', async () => {
    vi.stubGlobal('__copyText', async () => false)
    page = await mount()
    await click('Copy API URL')
    expect(page.byLabel('Copied!')).toBeUndefined()
  })
})
