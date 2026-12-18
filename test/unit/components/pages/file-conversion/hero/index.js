import { act, createElement } from 'react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import { createHeadlessRoot } from '../../../../../utils/headless-root'

const mocks = vi.hoisted(() => ({
  activeTab: 'browser',
  controls: null,
  currentUrl: null,
  fetchConversion: null,
  fetchState: null,
  historyClick: null,
  load: null,
  toggle: null,
  viewport: null
}))

vi.mock(
  '../../../../../../src/components/pages/file-conversion/hero/use-fetch-conversion',
  () => ({
    conversionSnippets: () => ({}),
    useFetchConversion: state => {
      mocks.fetchState = state
      return mocks.fetchConversion
    }
  })
)
vi.mock(
  '../../../../../../src/components/pages/file-conversion/hero/viewport',
  () => ({
    Viewport: props => {
      mocks.viewport = props
      return null
    }
  })
)
vi.mock(
  '../../../../../../src/components/pages/file-conversion/hero/controls',
  () => ({
    ConversionControls: props => {
      mocks.controls = props
      return null
    }
  })
)
vi.mock('components/hook/use-browser-navigation', () => ({
  useBrowserNavigation: ({ load }) => {
    mocks.load = load
    return {
      currentUrl: mocks.currentUrl,
      details: { activeTab: mocks.activeTab },
      toolbar: { handleHistoryClick: mocks.historyClick },
      handleWindowClick: () => {}
    }
  }
}))
vi.mock('components/patterns/BrowserHero/BrowserHero', () => ({
  BrowserHero: ({ children }) => children
}))
vi.mock('components/patterns/BrowserToolbar/BrowserWindow', () => ({
  BrowserWindow: ({ children }) => children
}))
vi.mock('components/patterns/BrowserToolbar/BrowserToolbar', () => ({
  BrowserToolbar: () => null
}))
vi.mock('helpers/gtag', () => ({ trackEvent: () => {} }))

const { Hero } = await import(
  '../../../../../../src/components/pages/file-conversion/hero'
)
const { SAMPLES } = await import(
  '../../../../../../src/components/pages/file-conversion/hero/conversion-options'
)

const [MARKDOWN_SAMPLE, HTML_SAMPLE] = SAMPLES
const OTHER_URL = 'https://example.com/file.docx'

let root

const toggle = (name, checked) =>
  act(async () => mocks.controls.onToggle(name, checked))

const mount = async ({ url = MARKDOWN_SAMPLE.url } = {}) => {
  mocks.currentUrl = url
  await act(async () => root.render(createElement(Hero, { key: url })))
}

beforeEach(async () => {
  mocks.activeTab = 'browser'
  mocks.fetchConversion = vi.fn()
  mocks.historyClick = vi.fn()
  root = createHeadlessRoot()
  await mount()
})

afterEach(async () => {
  await act(async () => root.unmount())
  vi.unstubAllGlobals()
})

describe('file conversion hero', () => {
  test('starts from the saved markdown without a request', () => {
    expect(mocks.viewport.result).toEqual(
      expect.objectContaining({
        url: MARKDOWN_SAMPLE.url,
        format: 'markdown'
      })
    )
    expect(mocks.fetchConversion).not.toHaveBeenCalled()
  })

  test('a format on a sample opens the sample of that format', async () => {
    await act(async () => mocks.controls.onFormat('html'))
    expect(mocks.historyClick).toHaveBeenCalledWith(HTML_SAMPLE.url)
    expect(mocks.fetchConversion).not.toHaveBeenCalled()
  })

  test('the current format asks for nothing', async () => {
    await mount({ url: OTHER_URL })
    await act(async () => mocks.controls.onFormat('markdown'))
    expect(mocks.historyClick).not.toHaveBeenCalled()
    expect(mocks.fetchConversion).not.toHaveBeenCalled()
  })

  test('a format on any other URL converts that URL', async () => {
    await mount({ url: OTHER_URL })
    await act(async () => mocks.controls.onFormat('text'))
    expect(mocks.fetchConversion).toHaveBeenCalledWith(
      OTHER_URL,
      expect.objectContaining({ format: 'text' })
    )
    expect(mocks.controls.format).toBe('text')
  })

  test('loading a sample shows its saved result in its own format', async () => {
    await act(async () => mocks.load(HTML_SAMPLE.url))
    expect(mocks.viewport.result.url).toBe(HTML_SAMPLE.url)
    expect(mocks.controls.format).toBe('html')
    expect(mocks.fetchConversion).not.toHaveBeenCalled()
  })

  test('a sample is converted live when the response is wanted', async () => {
    await act(async () =>
      mocks.load(HTML_SAMPLE.url, { needsResponseDetails: true, track: true })
    )
    expect(mocks.fetchConversion).toHaveBeenCalledWith(HTML_SAMPLE.url, {
      track: true,
      format: 'html',
      options: { images: true, links: true, landscape: false }
    })
  })

  test('a toggle converts again, and back to the default is saved', async () => {
    await toggle('images', false)
    expect(mocks.fetchConversion).toHaveBeenCalledTimes(1)
    await toggle('images', true)
    expect(mocks.fetchConversion).toHaveBeenCalledTimes(1)
  })

  test('a toggle with a response tab open always converts live', async () => {
    mocks.activeTab = 'data'
    await mount({ url: HTML_SAMPLE.url })
    await toggle('images', true)
    expect(mocks.fetchConversion).toHaveBeenCalledWith(
      HTML_SAMPLE.url,
      expect.objectContaining({ format: 'html' })
    )
  })

  test('showing a saved result drops the request in flight', async () => {
    const abort = vi.fn()
    mocks.fetchState.abortRef.current = { abort }
    await act(async () => mocks.load(HTML_SAMPLE.url))
    expect(abort).toHaveBeenCalled()
  })

  test('leaving the page aborts the request in flight', async () => {
    const abort = vi.fn()
    mocks.fetchState.abortRef.current = { abort }
    await act(async () => root.unmount())
    expect(abort).toHaveBeenCalled()
  })
})
