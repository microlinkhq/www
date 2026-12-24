import { act } from 'react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import AnimatedPage from '../../../../src/pages/tools/website-screenshot/animated'
import FullPagePage from '../../../../src/pages/tools/website-screenshot/full-page'
import MobilePage from '../../../../src/pages/tools/website-screenshot/mobile'
import PdfPage from '../../../../src/pages/tools/website-to-pdf'
import ScreenshotPage from '../../../../src/pages/tools/website-screenshot'
import { deferred, mountToolPage, storage } from '../../../utils/tool-page'

vi.mock('components/patterns/Layout', () => ({
  default: ({ children }) => children
}))
vi.mock('@tippyjs/react', () => ({ default: ({ children }) => children }))
vi.mock('components/elements/PdfViewer/PdfViewer', () => ({
  default: () => 'PDF preview'
}))
vi.mock('helpers/is-ssr', () => ({
  get isSSR () {
    return typeof window === 'undefined'
  }
}))
vi.mock('components/hook/use-local-storage', async importOriginal => {
  const { importLocalStorageHook } = await import('../../../utils/tool-page')
  return importLocalStorageHook(importOriginal)
})
vi.mock('components/hook/use-query-state', () => ({
  useQueryState: () => [globalThis.__query, () => {}]
}))
vi.mock('helpers/gtag', () => ({
  trackEvent: (...args) => globalThis.__trackEvent(...args)
}))
vi.mock('helpers/microlink', () => ({
  default: { request: (...args) => globalThis.__request(...args) }
}))

const NOW = Date.UTC(2026, 0, 2, 3, 4, 5)
const DAY_MS = 24 * 60 * 60 * 1000
const HISTORY_LIMIT = 12
const THUMBNAIL = 'image/jpeg;244x244;q=0.85'
const DEFAULT_OVERLAY =
  'linear-gradient(225deg, #FF057C 0%, #8D0B93 50%, #321575 100%)'
const SCREENSHOT = { url: 'https://cdn.example/shot.png', width: 10 }
const RECORDING = {
  url: 'https://cdn.example/shot.png',
  animated: { url: 'https://cdn.example/shot.mp4' }
}
const PDF = { url: 'https://cdn.example/file.pdf', pages: 2 }

const responseWith = data => ({
  status: 'success',
  data,
  response: { headers: { 'x-cache-status': 'MISS' } }
})

const screenshotOptions = overrides => ({
  meta: false,
  screenshot: { type: 'png', fullPage: false },
  viewport: { width: 1920, height: 1080 },
  adblock: true,
  force: false,
  ...overrides
})

const pdfOptions = overrides => ({
  meta: false,
  pdf: { format: 'A4', landscape: false, scale: 0.6, margin: '10px' },
  screenshot: true,
  adblock: true,
  force: false,
  prerender: true,
  mediaType: 'screen',
  ...overrides
})

const SCREENSHOT_TOOL = {
  field: 'ws-url',
  entity: 'screenshot',
  data: { screenshot: SCREENSHOT },
  stored: { screenshot: SCREENSHOT, thumbnail: THUMBNAIL },
  failure: 'Failed to capture screenshot.'
}

const TOOLS = [
  {
    ...SCREENSHOT_TOOL,
    name: 'website screenshot',
    Page: ScreenshotPage,
    historyKey: 'screenshot-history',
    event: ['screenshot generate', { variant: 'standard' }],
    request: screenshotOptions(),
    settings: {
      type: 'png',
      fullPage: false,
      device: 'desktop',
      aspectRatio: '16:9',
      customWidth: '1920',
      customHeight: '1080',
      overlayEnabled: false,
      overlayBackground: DEFAULT_OVERLAY,
      overlayCustomHex: '',
      adblock: true,
      cache: true
    },
    saved: {
      type: 'jpeg',
      fullPage: false,
      device: 'custom',
      aspectRatio: '4:3',
      customWidth: '800',
      customHeight: '600',
      overlayEnabled: true,
      overlayBackground: '#000000',
      overlayCustomHex: 'FF057C',
      adblock: false,
      cache: false
    },
    savedRequest: screenshotOptions({
      screenshot: {
        type: 'jpeg',
        fullPage: false,
        overlay: { background: '#FF057C' }
      },
      viewport: { width: 800, height: 600 },
      adblock: false,
      force: true
    }),
    legacy: {
      type: 'png',
      fullPage: true,
      device: 'desktop',
      customWidth: '1920',
      customHeight: '1080',
      overlayEnabled: false
    },
    legacyRequest: screenshotOptions({
      screenshot: { type: 'png', fullPage: true }
    }),
    legacySettings: {
      type: 'png',
      fullPage: true,
      device: 'desktop',
      aspectRatio: '16:9',
      customWidth: '1920',
      customHeight: '1080',
      overlayEnabled: false,
      overlayBackground: DEFAULT_OVERLAY,
      overlayCustomHex: '',
      adblock: true,
      cache: true
    }
  },
  {
    ...SCREENSHOT_TOOL,
    name: 'full page screenshot',
    Page: FullPagePage,
    historyKey: 'screenshot-history/full-page',
    event: ['screenshot generate', { variant: 'full-page' }],
    request: screenshotOptions({
      screenshot: { type: 'png', fullPage: true },
      viewport: { width: 1920 }
    }),
    settings: {
      type: 'png',
      fullPage: false,
      device: 'desktop',
      customWidth: '1920',
      adblock: true,
      cache: true
    },
    saved: {
      type: 'jpeg',
      fullPage: false,
      device: 'custom',
      customWidth: '800',
      adblock: false,
      cache: false
    },
    savedRequest: screenshotOptions({
      screenshot: { type: 'jpeg', fullPage: true },
      viewport: { width: 800 },
      adblock: false,
      force: true
    }),
    legacy: {
      type: 'png',
      fullPage: false,
      device: 'desktop',
      customWidth: ''
    },
    legacyRequest: screenshotOptions({
      screenshot: { type: 'png', fullPage: true },
      viewport: { width: 1920 }
    }),
    legacySettings: {
      type: 'png',
      fullPage: false,
      device: 'desktop',
      customWidth: '',
      adblock: true,
      cache: true
    }
  },
  {
    ...SCREENSHOT_TOOL,
    name: 'mobile screenshot',
    Page: MobilePage,
    historyKey: 'screenshot-history/mobile',
    event: ['screenshot generate', { variant: 'mobile' }],
    request: screenshotOptions({
      viewport: { width: 393, height: 852, isMobile: true, isLandscape: false }
    }),
    settings: {
      type: 'png',
      fullPage: false,
      phoneId: 'iphone-17',
      landscape: false,
      adblock: true,
      cache: true
    },
    saved: {
      type: 'jpeg',
      fullPage: true,
      phoneId: 'galaxy-s26',
      landscape: true,
      adblock: false,
      cache: false
    },
    savedRequest: screenshotOptions({
      screenshot: { type: 'jpeg', fullPage: true },
      viewport: { width: 800, height: 360, isMobile: true, isLandscape: true },
      adblock: false,
      force: true
    }),
    legacy: { type: 'png', fullPage: false },
    legacyRequest: screenshotOptions({
      viewport: { width: 393, height: 852, isMobile: true, isLandscape: false }
    }),
    legacySettings: {
      type: 'png',
      fullPage: false,
      phoneId: 'iphone-17',
      landscape: false,
      adblock: true,
      cache: true
    }
  },
  {
    ...SCREENSHOT_TOOL,
    name: 'animated screenshot',
    Page: AnimatedPage,
    entity: 'recording',
    historyKey: 'screenshot-history/animated',
    event: ['screenshot generate', { variant: 'animated' }],
    failure: 'Failed to capture animated screenshot.',
    data: { screenshot: RECORDING },
    stored: {
      screenshot: RECORDING,
      thumbnail: THUMBNAIL
    },
    request: {
      meta: false,
      screenshot: { animated: { duration: 5000 } },
      device: 'Macbook Pro 13',
      adblock: true,
      force: false
    },
    settings: { device: 'desktop', duration: '5', adblock: true, cache: true },
    saved: { device: 'mobile', duration: '99', adblock: false, cache: false },
    savedRequest: {
      meta: false,
      screenshot: { animated: { duration: 10000 } },
      device: 'iPhone 13 Pro Max',
      adblock: false,
      force: true
    },
    legacy: {},
    legacyRequest: {
      meta: false,
      screenshot: { animated: { duration: 5000 } },
      device: 'Macbook Pro 13',
      adblock: true,
      force: false
    },
    legacySettings: {
      device: 'desktop',
      duration: '5',
      adblock: true,
      cache: true
    }
  },
  {
    name: 'website to PDF',
    Page: PdfPage,
    field: 'pdf-url',
    entity: 'PDF',
    historyKey: 'pdf-history',
    event: ['pdf generate'],
    failure: 'Failed to generate PDF.',
    data: { pdf: PDF, screenshot: SCREENSHOT },
    stored: { pdf: PDF, screenshot: SCREENSHOT, thumbnail: THUMBNAIL },
    request: pdfOptions(),
    settings: {
      format: 'A4',
      landscape: false,
      mediaType: 'screen',
      scale: '0.6',
      margin: '10px',
      width: '',
      height: '',
      pageFrom: '',
      pageTo: '',
      adblock: true,
      cache: true,
      waitForLoad: false
    },
    saved: {
      format: 'Letter',
      landscape: true,
      mediaType: 'print',
      scale: '1',
      margin: '1cm',
      width: '640px',
      height: '480px',
      pageFrom: '2',
      pageTo: '3',
      adblock: false,
      cache: false,
      waitForLoad: true
    },
    savedRequest: pdfOptions({
      pdf: {
        format: 'Letter',
        landscape: true,
        scale: 1,
        margin: '1cm',
        width: '640px',
        height: '480px',
        pageRanges: '2-3'
      },
      adblock: false,
      force: true,
      mediaType: 'print',
      waitForTimeout: 4000
    }),
    legacy: {},
    legacyRequest: pdfOptions(),
    legacySettings: {
      format: 'A4',
      landscape: false,
      mediaType: 'screen',
      scale: '0.6',
      margin: '10px',
      width: '',
      height: '',
      pageFrom: '',
      pageTo: '',
      adblock: true,
      cache: true,
      waitForLoad: false
    }
  }
]

const savedEntry = (tool, id, settings, overrides) => ({
  id,
  createdAt: NOW - 1000,
  ...tool.stored,
  settings: { url: `https://${id}.example`, ...settings },
  ...overrides
})

describe.each(TOOLS)('$name', tool => {
  let page

  const mount = async () => {
    page = await mountToolPage(tool.Page)
  }
  const seed = entries =>
    storage.setItem(tool.historyKey, JSON.stringify(entries))
  const history = () => storage.read(tool.historyKey)
  const urlField = () => page.props(page.byId(tool.field)).value
  const generate = () => page.click(page.button('Generate'))
  const typeUrl = value => page.type(page.byId(tool.field), value)
  const submit = async value => {
    await typeUrl(value)
    await generate()
  }
  const expectRequest = (url, options) =>
    expect(JSON.stringify(globalThis.__request.mock.calls)).toBe(
      JSON.stringify([[url, options]])
    )
  const paintPreview = async () => {
    const [loading] = page.all(
      node => page.props(node).onLoad || page.props(node).onLoadedData
    )
    if (!loading) return
    const { onLoad } = page.props(loading)
    await page.fire(loading, onLoad ? 'onLoad' : 'onLoadedData')
  }
  const thumbnailOf = id =>
    page.byLabel(`Load ${tool.entity} of https://${id}.example`)

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'], now: NOW })
    storage.clear()
    vi.stubGlobal('__query', {})
    vi.stubGlobal('__trackEvent', vi.fn())
    vi.stubGlobal(
      '__request',
      vi.fn(async () => responseWith(tool.data))
    )
  })

  afterEach(async () => {
    await page.unmount()
    vi.unstubAllGlobals()
    vi.useRealTimers()
  })

  test('asks for the typed page with the default options', async () => {
    await mount()
    await submit(' example.com ')
    expectRequest('https://example.com', tool.request)
    expect(globalThis.__trackEvent.mock.calls).toEqual([tool.event])
    expect(urlField()).toBe('https://example.com')
  })

  test('saves the result under its key with the exact stored shape', async () => {
    await mount()
    await submit('https://example.com')
    const [{ mqlQuery }] = history()
    expect(mqlQuery).toContain('https://example.com')
    const { screenshot, pdf, thumbnail } = tool.stored
    expect(storage.getItem(tool.historyKey)).toBe(
      JSON.stringify([
        {
          id: String(NOW),
          createdAt: NOW,
          pdf,
          screenshot,
          thumbnail,
          nerdStats: { 'x-cache-status': 'MISS' },
          mqlQuery,
          responseData: JSON.stringify(
            { status: 'success', data: tool.data },
            null,
            2
          ),
          settings: { url: 'https://example.com', ...tool.settings }
        }
      ])
    )
    expect(
      page.byLabel(`Load ${tool.entity} of https://example.com`).attributes[
        'aria-selected'
      ]
    ).toBe('true')
  })

  test('keeps the newest entries when the history is full', async () => {
    seed(
      Array.from({ length: HISTORY_LIMIT }, (_, index) =>
        savedEntry(tool, `s${index}`, tool.saved)
      )
    )
    await mount()
    await submit('https://example.com')
    const ids = history().map(entry => entry.id)
    expect(ids).toHaveLength(HISTORY_LIMIT)
    expect(ids.slice(0, 2)).toEqual([String(NOW), 's0'])
    expect(ids).not.toContain(`s${HISTORY_LIMIT - 1}`)
  })

  test('drops entries that are a day old when it opens', async () => {
    seed([
      savedEntry(tool, 'fresh', tool.saved, { createdAt: NOW - DAY_MS + 1 }),
      savedEntry(tool, 'expired', tool.saved, { createdAt: NOW - DAY_MS })
    ])
    await mount()
    expect(history().map(entry => entry.id)).toEqual(['fresh'])
    expect(thumbnailOf('fresh')).toBeDefined()
    expect(thumbnailOf('expired')).toBeUndefined()
  })

  test('replaces a stored history that is not a list', async () => {
    seed({ broken: true })
    await mount()
    expect(history()).toEqual([])
  })

  test('reopening an entry brings back its options and its result', async () => {
    seed([savedEntry(tool, 'old', tool.saved)])
    await mount()
    await page.click(thumbnailOf('old'))
    expect(urlField()).toBe('https://old.example')
    expect(thumbnailOf('old').attributes['aria-selected']).toBe('true')
    expect(page.text()).not.toContain('will appear here')
    expect(globalThis.__request).not.toHaveBeenCalled()

    await generate()
    expectRequest('https://old.example', tool.savedRequest)
    expect(history()[0].settings).toEqual({
      url: 'https://old.example',
      ...tool.saved
    })
  })

  test('the saved stats of a reopened entry can be opened, and the next request closes them', async () => {
    seed([
      savedEntry(tool, 'old', tool.saved, {
        nerdStats: { 'x-cache-status': 'HIT' },
        mqlQuery: 'saved query',
        responseData: '{}'
      })
    ])
    await mount()
    await page.click(thumbnailOf('old'))
    await paintPreview()
    await page.click(page.byLabel('Show stats for nerds'))
    expect(page.text()).toContain('HIT')
    expect(page.text()).toContain('saved query')

    await generate()
    await paintPreview()
    expect(page.byLabel('Show stats for nerds')).toBeDefined()
    expect(page.text()).not.toContain('MISS')
  })

  test('reopening an entry with missing settings uses the defaults', async () => {
    seed([savedEntry(tool, 'old', tool.legacy)])
    await mount()
    await page.click(thumbnailOf('old'))
    await generate()
    expectRequest('https://old.example', tool.legacyRequest)
    expect(history()[0].settings).toEqual({
      url: 'https://old.example',
      ...tool.legacySettings
    })
  })

  test('deleting an entry removes only that one', async () => {
    seed([
      savedEntry(tool, 'one', tool.saved),
      savedEntry(tool, 'two', tool.saved)
    ])
    await mount()
    await page.click(thumbnailOf('two'))
    await page.fire(
      page.byLabel(`Delete ${tool.entity} of https://one.example`),
      'onClick'
    )
    expect(history().map(entry => entry.id)).toEqual(['two'])
    expect(thumbnailOf('two').attributes['aria-selected']).toBe('true')
  })

  test('a failed request shows its message, saves nothing and can be retried', async () => {
    globalThis.__request.mockRejectedValueOnce({})
    await mount()
    await submit('https://example.com')
    expect(page.text()).toContain(tool.failure)
    expect(history()).toEqual([])

    await typeUrl('https://typed-later.example')
    await page.click(page.button('Try again'))
    expect(globalThis.__request.mock.calls.map(([url]) => url)).toEqual([
      'https://example.com',
      'https://example.com'
    ])
    expect(page.text()).not.toContain(tool.failure)
    expect(history()).toHaveLength(1)
  })

  test('?state= shows its error before any request', async () => {
    vi.stubGlobal('__query', { state: 'ETIMEOUT' })
    await mount()
    expect(page.text()).toContain('Request timed out')
    expect(globalThis.__request).not.toHaveBeenCalled()
  })

  test('a response without the asset is not saved', async () => {
    globalThis.__request.mockResolvedValueOnce(responseWith({ title: 'x' }))
    await mount()
    await submit('https://example.com')
    expect(history()).toEqual([])
    expect(page.button('Try again')).toBeUndefined()
    expect(page.text()).toContain('will appear here')
  })

  test('retrying before any request asks for nothing', async () => {
    vi.stubGlobal('__query', { state: 'ETIMEOUT' })
    await mount()
    await page.click(page.button('Try again'))
    expect(globalThis.__request).not.toHaveBeenCalled()
  })

  test('refuses text that is not a URL until it is edited', async () => {
    await mount()
    for (const value of ['', '   ', 'not a url']) {
      await submit(value)
      expect(page.byId(`${tool.field}-error`).textContent).toBe(
        'Please enter a valid URL (e.g., example.com)'
      )
      expect(page.byId(tool.field).attributes['aria-describedby']).toBe(
        `${tool.field}-error`
      )
      await typeUrl('n')
      expect(page.byId(`${tool.field}-error`)).toBeUndefined()
    }
    expect(globalThis.__request).not.toHaveBeenCalled()
  })

  test('Enter submits once and is ignored while a request runs', async () => {
    const pending = deferred()
    globalThis.__request.mockReturnValueOnce(pending.promise)
    await mount()
    await typeUrl('https://example.com')
    await page.press(page.byId(tool.field), 'a')
    expect(globalThis.__request).not.toHaveBeenCalled()
    await page.press(page.byId(tool.field), 'Enter')
    await page.press(page.byId(tool.field), 'Enter')
    expect(globalThis.__request).toHaveBeenCalledTimes(1)
    await act(async () => pending.resolve(responseWith(tool.data)))
    expect(history()).toHaveLength(1)
  })
})

describe('per tool limits and fallbacks', () => {
  const [standard, , mobile, animated, pdf] = TOOLS
  let page

  const reopen = async (tool, settings) => {
    storage.setItem(
      tool.historyKey,
      JSON.stringify([savedEntry(tool, 'old', settings)])
    )
    page = await mountToolPage(tool.Page)
    await page.click(page.byLabel(`Load ${tool.entity} of https://old.example`))
    await page.click(page.button('Generate'))
  }
  const requestedOptions = () => globalThis.__request.mock.calls[0]?.[1]

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'], now: NOW })
    storage.clear()
    vi.stubGlobal('__query', {})
    vi.stubGlobal('__trackEvent', vi.fn())
    vi.stubGlobal(
      '__request',
      vi.fn(async () => responseWith(pdf.data))
    )
  })

  afterEach(async () => {
    await page.unmount()
    vi.unstubAllGlobals()
    vi.useRealTimers()
  })

  test('a viewport of exactly 8000px of perimeter is requested', async () => {
    await reopen(standard, {
      ...standard.saved,
      customWidth: '6000',
      customHeight: '2000'
    })
    expect(requestedOptions().viewport).toEqual({ width: 6000, height: 2000 })
  })

  test('a bigger viewport is refused with its limit', async () => {
    await reopen(standard, {
      ...standard.saved,
      customWidth: '6000',
      customHeight: '2001'
    })
    expect(globalThis.__request).not.toHaveBeenCalled()
    expect(page.text()).toContain('Please use 8000px or less.')
  })

  test('a recording shorter than the minimum is stretched to it', async () => {
    await reopen(animated, { ...animated.saved, duration: '1' })
    expect(requestedOptions().screenshot.animated.duration).toBe(2000)
  })

  test('a recording of an unknown device uses the desktop one', async () => {
    await reopen(animated, { ...animated.saved, device: 'watch' })
    expect(requestedOptions().device).toBe('Macbook Pro 13')
  })

  test('an unknown phone uses the default one', async () => {
    await reopen(mobile, {
      ...mobile.saved,
      phoneId: 'gone',
      landscape: false
    })
    expect(requestedOptions().viewport).toMatchObject({
      width: 393,
      height: 852
    })
  })

  test('a recording with an unreadable length lasts the default one', async () => {
    await reopen(animated, { ...animated.saved, duration: 'soon' })
    expect(requestedOptions().screenshot.animated.duration).toBe(5000)
  })

  test('a saved recording without its own thumbnail shows its capture', async () => {
    storage.setItem(
      animated.historyKey,
      JSON.stringify([
        savedEntry(animated, 'old', animated.saved, {
          thumbnail: null,
          screenshot: { url: 'https://cdn.example/capture.mp4' }
        })
      ])
    )
    page = await mountToolPage(animated.Page)
    const [image] = page
      .byLabel(`Load ${animated.entity} of https://old.example`)
      .childNodes.filter(node => node.nodeName === 'IMG')
    expect(page.props(image).src).toBe('https://cdn.example/capture.mp4')
  })

  test('a PDF without a screenshot is saved without a thumbnail', async () => {
    globalThis.__request.mockResolvedValueOnce(responseWith({ pdf: PDF }))
    page = await mountToolPage(pdf.Page)
    await page.type(page.byId(pdf.field), 'https://example.com')
    await page.click(page.button('Generate'))
    expect(storage.read(pdf.historyKey)).toMatchObject([{ thumbnail: null }])
  })
})
