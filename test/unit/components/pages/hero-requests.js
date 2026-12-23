import React, { act } from 'react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import { Hero as MetadataHero } from '../../../../src/components/pages/metadata/hero'
import { PdfBrowser } from '../../../../src/components/pages/pdf/hero/pdf-browser'
import { Hero as ScreenshotHero } from '../../../../src/components/pages/screenshot/hero'
import ScreenshotDemo from '../../../../src/components/pages/screenshot/lang/screenshot-demo'
import { stubApiRequests } from '../../../utils/api-requests'
import { mountInFakeDom } from '../../../utils/fake-dom'

vi.mock('helpers/api-fetch', () => ({
  fetchApi: (...args) => globalThis.__fetchApi(...args)
}))
vi.mock('helpers/gtag', () => ({
  trackEvent: (...args) => globalThis.__trackEvent(...args)
}))
vi.mock('components/hook/use-error-modal-focus', () => ({
  useErrorModalFocus: ({ error, errorModalRef }) => {
    globalThis.__openModalRef = error ? errorModalRef : undefined
  }
}))
vi.mock('components/pages/screenshot/loading-overlay', () => ({
  LoadingOverlay: ({ dim }) => (
    <div role='status' aria-label='Loading screenshot' data-dim={String(dim)} />
  )
}))
vi.mock('components/patterns/SignupLink', () => ({ SignupLink: () => null }))
vi.mock('components/elements/PdfViewer/PdfViewer', () => ({
  default: ({ src, onLoad, onError }) => (
    <img src={src} onLoad={onLoad} onError={onError} />
  )
}))

const BLUR_MS = 200
const REQUEST_MS = 1200
const FIRST = 'https://example.com/first'
const SECOND = 'https://example.com/second'
const LOADING_LABEL =
  /^(Loading screenshot|Generating PDF…|Loading metadata…?)$/

const HEROES = [
  {
    name: 'screenshot hero',
    product: 'screenshot',
    Hero: ScreenshotHero,
    asset: url => ({ screenshot: { url } })
  },
  {
    name: 'screenshot demo',
    product: 'screenshot',
    Hero: ScreenshotDemo,
    asset: url => ({ screenshot: { url } })
  },
  {
    name: 'pdf hero',
    product: 'pdf',
    Hero: PdfBrowser,
    asset: url => ({ pdf: { url } })
  },
  { name: 'metadata hero', product: 'metadata', Hero: MetadataHero }
]
const ASSET_HEROES = HEROES.filter(({ asset }) => asset)
const SCREENSHOT_HEROES = HEROES.filter(
  ({ product }) => product === 'screenshot'
)

describe('product hero requests', () => {
  let page
  let requests
  let onRequestTiming
  let trackEvent

  const mount = async Hero => {
    page = await mountInFakeDom(<Hero onRequestTiming={onRequestTiming} />, {
      window: { matchMedia: () => ({ matches: false }) }
    })
  }
  const input = () => page.byLabel('Browser address bar')
  const isLoading = () =>
    page.all(node => LOADING_LABEL.test(node.attributes['aria-label'])).length >
    0
  const hasError = () =>
    page.all(node => node.attributes.role === 'dialog').length > 0
  const image = src =>
    page.all(node => node.attributes.src === src && page.props(node).onLoad)[0]
  const enter = async url => {
    await page.focus(input())
    await page.type(input(), url)
    await page.press(input(), 'Enter')
    await page.wait(BLUR_MS)
  }
  const answer = (index, data) => act(async () => requests[index].succeed(data))

  beforeEach(() => {
    vi.useFakeTimers()
    requests = stubApiRequests()
    onRequestTiming = vi.fn()
    trackEvent = vi.fn()
    vi.stubGlobal('__trackEvent', trackEvent)
  })

  afterEach(async () => {
    await page.unmount()
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  test.each(HEROES)(
    '$name: a replaced request never clears the newer spinner',
    async ({ Hero, asset = () => ({ title: 'old' }) }) => {
      await mount(Hero)
      await enter(FIRST)
      await enter(SECOND)
      expect(requests[0].signal.aborted).toBe(true)
      expect(isLoading()).toBe(true)

      await answer(0, asset('https://cdn.test/old.png'))
      expect(isLoading()).toBe(true)
      expect(onRequestTiming).not.toHaveBeenCalled()

      await act(async () => requests[1].fail())
      expect(isLoading()).toBe(false)
      expect(hasError()).toBe(true)
    }
  )

  test.each(HEROES)(
    '$name: a replaced request that rejects changes nothing',
    async ({ Hero }) => {
      await mount(Hero)
      await enter(FIRST)
      await enter(SECOND)
      await act(async () => requests[0].reject(new TypeError('offline')))
      expect(isLoading()).toBe(true)
      expect(hasError()).toBe(false)
    }
  )

  test.each(ASSET_HEROES)(
    '$name: only the awaited asset clears the spinner',
    async ({ Hero, asset }) => {
      const src = 'https://cdn.test/new'
      await mount(Hero)
      await enter(FIRST)
      await answer(0, asset(src))
      expect(isLoading()).toBe(true)
      await act(async () => page.props(image(src)).onLoad())
      expect(isLoading()).toBe(false)
    }
  )

  test.each(ASSET_HEROES)(
    '$name: an asset that finishes after a new request keeps its spinner',
    async ({ Hero, asset }) => {
      const src = 'https://cdn.test/new'
      await mount(Hero)
      await enter(FIRST)
      await answer(0, asset(src))
      await enter(SECOND)
      await act(async () => page.props(image(src)).onLoad())
      expect(isLoading()).toBe(true)
    }
  )

  test.each(ASSET_HEROES)(
    '$name: asks the API for its own product',
    async ({ Hero, product }) => {
      await mount(Hero)
      await enter(FIRST)
      expect(new URLSearchParams(requests[0].query).has(product)).toBe(true)
    }
  )

  test.each(SCREENSHOT_HEROES)(
    '$name: dims the spinner only over an image already shown',
    async ({ Hero }) => {
      const dim = () =>
        page.all(node => node.attributes['data-dim'])[0].attributes['data-dim']
      await mount(Hero)
      await enter(FIRST)
      expect(dim()).toBe('false')

      const [saved] = page.all(node => node.nodeName === 'IMG')
      await act(async () => page.props(saved).onLoad())
      await enter(SECOND)
      expect(dim()).toBe('true')
    }
  )

  test.each(SCREENSHOT_HEROES)(
    '$name: traps focus inside its error',
    async ({ Hero }) => {
      await mount(Hero)
      await enter(FIRST)
      await act(async () => requests[0].fail())
      expect(globalThis.__openModalRef?.current).toBeTruthy()
    }
  )

  test.each(HEROES)(
    '$name: an answer without an asset ends the request with no error',
    async ({ Hero }) => {
      await mount(Hero)
      await enter(FIRST)
      await answer(0, {})
      expect(isLoading()).toBe(false)
      expect(hasError()).toBe(false)
    }
  )

  test('metadata hero: an answer without a body keeps the shown metadata', async () => {
    const onUrlChange = vi.fn()
    const onDataChange = vi.fn()
    page = await mountInFakeDom(
      <MetadataHero onUrlChange={onUrlChange} onDataChange={onDataChange} />,
      { window: { matchMedia: () => ({ matches: false }) } }
    )
    await enter(FIRST)
    await act(async () => requests[0].succeedWithoutBody())

    expect(onUrlChange).not.toHaveBeenCalled()
    expect(onDataChange).not.toHaveBeenCalled()
    expect(isLoading()).toBe(false)
    expect(hasError()).toBe(false)
  })

  test.each(HEROES)(
    '$name: reports how long an answered request took',
    async ({ Hero }) => {
      await mount(Hero)
      await enter(FIRST)
      await page.wait(REQUEST_MS - BLUR_MS)
      await answer(0, {})
      expect(onRequestTiming.mock.calls).toEqual([[REQUEST_MS, FIRST]])
    }
  )

  test.each(HEROES)(
    '$name: does not time a request the API refused',
    async ({ Hero }) => {
      await mount(Hero)
      await enter(FIRST)
      await act(async () => requests[0].fail())
      expect(onRequestTiming).not.toHaveBeenCalled()
    }
  )

  test.each(HEROES)(
    '$name: stays quiet when the browser stops the request',
    async ({ Hero }) => {
      await mount(Hero)
      await enter(FIRST)
      await act(async () =>
        requests[0].reject(new DOMException('stopped', 'AbortError'))
      )
      expect(isLoading()).toBe(false)
      expect(hasError()).toBe(false)
    }
  )

  test.each(HEROES)(
    '$name: the blur after Escape sends nothing',
    async ({ Hero }) => {
      await mount(Hero)
      const { value } = input()
      await page.focus(input())
      await page.type(input(), 'example.com/draft')
      await page.press(input(), 'Escape')
      expect(page.document.activeElement).toBeNull()
      await page.wait(BLUR_MS)
      expect(requests).toEqual([])
      expect(input().value).toBe(value)
    }
  )

  test.each(HEROES)(
    '$name: tracks a submitted URL and not a step back',
    async ({ Hero, product }) => {
      await mount(Hero)
      await enter(FIRST)
      await page.click(page.byLabel('Go back'))
      expect(requests).toHaveLength(2)
      expect(trackEvent.mock.calls).toEqual([['demo submit', { product }]])
    }
  )
})
