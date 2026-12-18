import React, { act } from 'react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import { Hero } from '../../../../../../src/components/pages/metadata/hero'
import { AGENT_TASK } from '../../../../../../src/helpers/agent-prompt'
import { SAVED_METADATA } from '../../../../../../src/helpers/saved-metadata'
import { stubApiRequests } from '../../../../../utils/api-requests'
import { mountInFakeDom } from '../../../../../utils/fake-dom'
import { browserTab, openedRequest } from '../../../../../utils/browser-tabs'
import {
  lastQuery,
  optionCheckbox,
  setOption
} from '../../../../../utils/option-toggles'
import { stripForDisplay } from '../../../../../../src/helpers/browser-address'

vi.mock('helpers/api-fetch', () => ({
  fetchApi: (...args) => globalThis.__fetchApi(...args)
}))
vi.mock('helpers/gtag', () => ({ trackEvent: () => {} }))
vi.mock('components/pages/metadata/hero/intro', () => ({
  HeroIntro: () => null
}))
vi.mock('components/patterns/BrowserToolbar/BrowserDetails', () => ({
  BrowserDetails: ({ activeTab, headers, snippets, prompt }) => {
    if (activeTab === 'prompt') return prompt
    return activeTab !== 'browser' && headers
      ? `Response details ${snippets?.JavaScript}`
      : null
  }
}))

const LABEL = 'Saved example'
const OTHER_URL = 'https://example.com/a?b=1&c=2'
const LONGEST_OLD_DELAY_MS = 120000
const BLUR_MS = 200
const SLOW_CLICK_MS = 400
const LINE_REVEAL_MS = 5000
const LIVE_DATA = { url: OTHER_URL, title: 'Live title' }

let requests
let page

const input = () => page.byLabel('Browser address bar')
const urls = () => requests.map(({ url }) => url)
const queries = () => globalThis.__fetchApi.mock.calls.map(([query]) => query)

const enter = async url => {
  await page.focus(input())
  await page.type(input(), url.replace('https://', ''))
  await page.press(input(), 'Enter')
  await page.wait(BLUR_MS)
}

beforeEach(async () => {
  vi.useFakeTimers()
  requests = stubApiRequests()
  page = await mountInFakeDom(<Hero onRequestTiming={() => {}} />, {
    window: { matchMedia: () => ({ matches: false }) }
  })
})

afterEach(async () => {
  await page.unmount()
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('metadata hero', () => {
  test('the Prompt tab names the metadata task and the URL on screen', async () => {
    await page.click(browserTab(page, 'Prompt'))
    expect(page.byLabel('Copy prompt')).toBeDefined()
    expect(page.text()).toContain(
      `${AGENT_TASK.metadata} ${SAVED_METADATA.url}`
    )
    expect(page.text()).not.toContain('undefined')
  })

  test('never calls the API, however long the page stays open', async () => {
    await page.wait(LONGEST_OLD_DELAY_MS)
    expect(requests).toEqual([])
    expect(page.text()).toContain(LABEL)
    expect(input().value).toBe(stripForDisplay(SAVED_METADATA.url))
  })

  test('Enter on a new URL asks for the fields the preview shows', async () => {
    await enter(OTHER_URL)
    expect(urls()).toEqual([OTHER_URL])
    expect(queries()[0]).toMatch(/&palette&video&audio$/)
  })

  test('a live result drops the saved label', async () => {
    await enter(OTHER_URL)
    await act(async () => requests[0].succeed(LIVE_DATA))
    await page.wait(LINE_REVEAL_MS)
    expect(page.text()).not.toContain(LABEL)
    expect(page.text()).toContain('Live title')
  })

  test('the globe opens the encoded API URL', async () => {
    await enter(OTHER_URL)
    expect(await openedRequest(page)).toBe(
      `https://api.microlink.io?url=${encodeURIComponent(
        OTHER_URL
      )}&palette&video&audio`
    )
  })

  test('a slow click on Go back does not also send the draft', async () => {
    await enter('https://example.com/first')
    await act(async () => requests[0].succeed(LIVE_DATA))
    requests.length = 0
    await page.focus(input())
    await page.type(input(), 'example.com/draft')
    await page.click(page.byLabel('Go back'), () => page.wait(SLOW_CLICK_MS))
    await page.wait(BLUR_MS)
    expect(urls()).toEqual([SAVED_METADATA.url])
  })

  test('the first Headers tab click requests the shown URL once', async () => {
    await page.click(browserTab(page, 'Headers'))
    expect(urls()).toEqual([SAVED_METADATA.url])
    await act(async () => requests[0].succeed(LIVE_DATA))
    expect(page.text()).toContain('Response details')
    expect(page.byLabel('Copy headers')).toBeDefined()
    expect(page.text()).toContain("microlink.metadata('https://microlink.io/'")
    expect(page.text()).toContain('palette: true')

    await page.click(browserTab(page, 'Rendered'))
    await page.click(browserTab(page, 'Headers'))
    expect(requests).toHaveLength(1)
  })

  test('the next URL does not show the response details of the last one', async () => {
    await enter(OTHER_URL)
    await act(async () => requests[0].succeed(LIVE_DATA))
    await enter('https://example.org')
    await page.click(browserTab(page, 'Headers'))
    expect(requests).toHaveLength(2)
    expect(page.text()).not.toContain('Response details')
  })

  test('a 200 without a JSON body keeps the preview and asks again for details', async () => {
    await enter(OTHER_URL)
    await act(async () => requests[0].succeedWithoutBody())
    expect(page.text()).toContain(LABEL)
    await page.click(browserTab(page, 'Headers'))
    expect(requests).toHaveLength(2)
  })

  test('a replaced request that answers late changes nothing', async () => {
    await enter(OTHER_URL)
    await enter('https://example.org')
    expect(requests[0].signal.aborted).toBe(true)
    await act(async () => requests[0].succeed(LIVE_DATA))
    expect(page.text()).not.toContain('Live title')
    expect(page.text()).toContain(LABEL)
  })

  test('arrow keys and Enter pick a URL from the history', async () => {
    await page.focus(input())
    await page.press(input(), 'ArrowDown')
    await page.press(input(), 'ArrowDown')
    await page.press(input(), 'Enter')
    await page.wait(BLUR_MS)
    expect(requests).toHaveLength(1)
    expect(urls()[0]).not.toBe(SAVED_METADATA.url)
  })

  test('unmounting during a request aborts it', async () => {
    await enter(OTHER_URL)
    await page.unmount()
    expect(requests[0].signal.aborted).toBe(true)
  })
})

describe('metadata options', () => {
  const checked = name => page.props(optionCheckbox(page, name)).checked

  test('start as the request the preview needs, iframe off', async () => {
    expect(['palette', 'video', 'audio', 'iframe'].map(checked)).toEqual([
      true,
      true,
      true,
      false
    ])
    await page.wait(LONGEST_OLD_DELAY_MS)
    expect(requests).toEqual([])
  })

  test('turning video off asks again for the shown URL without it', async () => {
    await setOption(page, 'video', false)
    expect(urls()).toEqual([SAVED_METADATA.url])
    expect(queries()[0]).toMatch(/&palette&audio$/)
  })

  test('iframe joins the request, the next URL and the globe', async () => {
    await setOption(page, 'iframe', true)
    await enter(OTHER_URL)
    expect(lastQuery()).toMatchObject({ iframe: '', url: OTHER_URL })
    const [query] = globalThis.__fetchApi.mock.calls.at(-1)
    expect(await openedRequest(page)).toBe(`https://api.microlink.io?${query}`)
  })

  test('an option set while a blurred draft waits reaches that draft', async () => {
    await page.focus(input())
    await page.type(input(), OTHER_URL)
    await page.blur(input())
    await setOption(page, 'iframe', true)
    await page.wait(BLUR_MS)
    expect(lastQuery()).toMatchObject({ iframe: '', url: OTHER_URL })
  })

  test('the code stays one metadata call with the chosen flags', async () => {
    await setOption(page, 'iframe', true)
    await page.click(browserTab(page, 'Headers'))
    await act(async () => requests.at(-1).succeed(LIVE_DATA))
    expect(page.text()).toContain("microlink.metadata('https://microlink.io/'")
    expect(page.text()).toContain('iframe: true')
    expect(page.text()).not.toMatch(/microlink\.(video|audio|embed)\(/)
  })
})
