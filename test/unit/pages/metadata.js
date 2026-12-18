import React, { StrictMode, act } from 'react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import MetaPage from '../../../src/pages/metadata'
import { findDemoLinkById } from '../../../src/helpers/demo-links'
import {
  stubApiRequests,
  stubMicrolinkRequests
} from '../../utils/api-requests'
import { mountInFakeDom } from '../../utils/fake-dom'
import { renderMarkup } from '../../utils/render-markup'
import { stripForDisplay } from '../../../src/helpers/browser-address'

vi.mock('components/patterns/Layout', () => ({
  default: ({ children }) => children
}))
vi.mock('helpers/api-fetch', () => ({
  fetchApi: (...args) => globalThis.__fetchApi(...args)
}))
vi.mock('helpers/microlink', async importOriginal => ({
  default: {
    ...(await importOriginal()).default,
    request: (...args) => globalThis.__microlinkRequest(...args)
  }
}))
vi.mock('@microlink/react', () => ({
  default: ({ url, setData }) => (
    <div data-card-url={url} data-card-title={setData?.title} />
  )
}))
vi.mock('helpers/gtag', () => ({ trackEvent: () => {} }))
vi.mock('components/pages/metadata/hero/intro', () => ({
  HeroIntro: () => null
}))
vi.mock('components/patterns/Clients', () => ({ Clients: () => null }))
vi.mock('components/patterns/OpenSource', () => ({
  default: () => null,
  getRepoStars: () => 0
}))
vi.mock('components/patterns/ProductStory/pricing', () => ({
  ProductPricing: () => null
}))
vi.mock('components/patterns/Features/Features', () => ({
  default: () => null
}))
vi.mock('components/pages/metadata/benchmark', () => ({
  Benchmark: () => null
}))
vi.mock('components/pages/metadata/playground', () => ({
  Playground: () => null
}))
vi.mock('components/pages/metadata/use-cases', () => ({
  UseCases: () => null
}))
vi.mock('components/pages/metadata/cta', () => ({
  CallToAction: () => null
}))
vi.mock('components/pages/metadata/stack', () => ({ Stack: () => null }))
vi.mock('components/pages/metadata/code-example', () => ({
  CodeExample: () => null
}))
vi.mock('components/hook/use-healthcheck', () => ({
  useHealthcheck: () => ({ meta: { p95_pretty: '1s', avg_pretty: '1s' } })
}))
vi.mock('components/pages/metadata/product-information', () => ({
  ProductInformation: () => null,
  TOP_FAQ_ITEMS: []
}))

const LABEL = 'Saved example'
const LONGEST_OLD_DELAY_MS = 120000
const BLUR_MS = 200
const OTHER_URL = 'https://example.com/a?b=1&c=2'
const SAVED = findDemoLinkById('microlink').data
const WINDOW = {
  matchMedia: () => ({ matches: false }),
  location: { search: '', pathname: '/metadata' }
}

let apiRequests
let cardRequests
let page

const mount = async (element = <MetaPage />) => {
  page = await mountInFakeDom(element, { window: WINDOW })
}

const input = () => page.byLabel('Browser address bar')
const requestedUrls = () => [
  ...apiRequests.map(({ url }) => url),
  ...cardRequests.map(({ url }) => url)
]

beforeEach(async () => {
  vi.useFakeTimers()
  apiRequests = stubApiRequests()
  cardRequests = stubMicrolinkRequests()
  await mount()
})

afterEach(async () => {
  await page.unmount()
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('/metadata before the visitor does anything', () => {
  test('never calls the API, however long the page stays open', async () => {
    await page.wait(LONGEST_OLD_DELAY_MS)
    expect(requestedUrls()).toEqual([])
    expect(input().value).toBe(stripForDisplay(SAVED.url))
    expect(page.text()).toContain(SAVED.title)
    expect(page.text()).toContain(LABEL)
    expect(page.text()).toContain('microlink.io · cached')
    expect(page.text()).not.toContain('stripe.com · cached')
  })

  test('never calls the API when React mounts it twice', async () => {
    await page.unmount()
    await mount(
      <StrictMode>
        <MetaPage />
      </StrictMode>
    )
    await page.wait(LONGEST_OLD_DELAY_MS)
    expect(requestedUrls()).toEqual([])
  })

  test('serves the saved result and its label in the first HTML', () => {
    const html = renderMarkup(<MetaPage />)
    expect(html).toContain(LABEL)
    expect(html).toContain(SAVED.url)
    expect(html).not.toContain('Loading metadata…')
  })
})

describe('/metadata after the visitor acts', () => {
  test('Enter on a new URL sends exactly one request for it', async () => {
    await page.focus(input())
    await page.type(input(), OTHER_URL.replace('https://', ''))
    await page.press(input(), 'Enter')
    await page.wait(BLUR_MS)
    expect(apiRequests.map(({ url }) => url)).toEqual([OTHER_URL])
    expect(cardRequests).toEqual([])
  })

  test('a successful request replaces the saved result', async () => {
    await page.focus(input())
    await page.type(input(), OTHER_URL.replace('https://', ''))
    await page.press(input(), 'Enter')
    await page.wait(BLUR_MS)
    await act(async () =>
      apiRequests[0].succeed({ url: OTHER_URL, title: 'Other page' })
    )
    await page.wait(BLUR_MS)
    expect(page.text()).not.toContain(LABEL)
    expect(page.text()).toContain('Other page')
    expect(page.text()).not.toContain(SAVED.title)
  })

  test('unmounting during a request aborts it', async () => {
    await page.focus(input())
    await page.type(input(), OTHER_URL.replace('https://', ''))
    await page.press(input(), 'Enter')
    await page.wait(BLUR_MS)
    expect(apiRequests).toHaveLength(1)
    await page.unmount()
    expect(apiRequests[0].signal.aborted).toBe(true)
  })

  test('focusing and leaving the field sends nothing', async () => {
    await page.focus(input())
    await page.blur(input())
    await page.wait(BLUR_MS)
    expect(requestedUrls()).toEqual([])
  })

  test('idle timing rotation stays on the saved URL', async () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.5)
    const secondUrl = 'https://example.org/other'
    for (const url of [OTHER_URL, secondUrl]) {
      await page.focus(input())
      await page.type(input(), url.replace('https://', ''))
      await page.press(input(), 'Enter')
      await page.wait(BLUR_MS)
      await act(async () => apiRequests.at(-1).succeed({ url, title: url }))
      await page.wait(BLUR_MS)
    }
    await page.wait(5000)
    expect(page.text()).toContain('microlink.io · cached')
    expect(page.text()).not.toContain('stripe.com · cached')
  })
})
