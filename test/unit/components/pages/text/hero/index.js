import { act, createElement } from 'react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import { createHeadlessRoot } from '../../../../../utils/headless-root'
import SAVED_TEXT from '../../../../../../src/components/pages/text/hero/saved-text.json'

const mocks = vi.hoisted(() => ({
  fetchText: null,
  fetchState: null,
  toggle: null,
  viewport: null
}))

vi.mock(
  '../../../../../../src/components/pages/text/hero/use-fetch-text',
  () => ({
    textSnippets: () => ({}),
    useFetchText: state => {
      mocks.fetchState = state
      return mocks.fetchText
    }
  })
)
vi.mock('../../../../../../src/components/pages/text/hero/viewport', () => ({
  Viewport: props => {
    mocks.viewport = props
    return null
  }
}))
vi.mock('components/hook/use-browser-navigation', () => ({
  useBrowserNavigation: () => ({
    currentUrl: 'https://stripe.dev/blog/payment-api-design',
    details: {},
    toolbar: {},
    handleWindowClick: () => {}
  })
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
vi.mock('components/patterns/OptionToggles/OptionToggles', () => ({
  OptionToggles: ({ onToggle }) => {
    mocks.toggle = onToggle
    return null
  }
}))
vi.mock('helpers/gtag', () => ({ trackEvent: () => {} }))

const { Hero } = await import(
  '../../../../../../src/components/pages/text/hero'
)

let root

const toggle = (name, checked) => act(async () => mocks.toggle(name, checked))

beforeEach(async () => {
  mocks.fetchText = vi.fn()
  root = createHeadlessRoot()
  await act(async () => root.render(createElement(Hero)))
})

afterEach(async () => {
  await act(async () => root.unmount())
  vi.unstubAllGlobals()
})

describe('text hero', () => {
  test('paints the saved text and its stats without a request', () => {
    expect(mocks.viewport.content.split('\n')).toEqual(
      SAVED_TEXT.text.split('\n').filter(line => line.trim())
    )
    expect(mocks.viewport.stats.noun).toBe('paragraph')
    expect(mocks.viewport.stats.words).toBeGreaterThan(1000)
    expect(mocks.fetchText).not.toHaveBeenCalled()
  })

  test('a toggle reads the page again with the new options', async () => {
    await toggle('headings', true)
    expect(mocks.fetchText).toHaveBeenCalledWith(
      'https://stripe.dev/blog/payment-api-design',
      { options: { paragraphs: false, headings: true } }
    )
  })

  test('a new result streams in and updates the stats', async () => {
    await act(async () =>
      mocks.fetchState.setResult({
        url: 'https://example.com',
        paragraphs: ['One', 'Two'],
        noun: 'heading'
      })
    )
    expect(mocks.viewport.stats).toEqual({
      noun: 'heading',
      items: 2,
      words: 2,
      tokens: 3
    })
  })

  test('leaving the page aborts the request in flight', async () => {
    const abort = vi.fn()
    mocks.fetchState.abortRef.current = { abort }
    await act(async () => root.unmount())
    expect(abort).toHaveBeenCalled()
  })
})
