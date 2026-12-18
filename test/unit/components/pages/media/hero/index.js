import { act, createElement } from 'react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import { createHeadlessRoot } from '../../../../../utils/headless-root'

const mocks = vi.hoisted(() => ({
  activeTab: 'browser',
  fetchMedia: null,
  fetchState: null,
  referrer: null,
  toggle: null,
  viewport: null
}))

vi.mock(
  '../../../../../../src/components/pages/media/hero/use-fetch-media',
  async importOriginal => ({
    ...(await importOriginal()),
    mediaSnippets: () => ({}),
    useFetchMedia: state => {
      mocks.fetchState = state
      return mocks.fetchMedia
    }
  })
)
vi.mock('../../../../../../src/components/pages/media/hero/viewport', () => ({
  Viewport: props => {
    mocks.viewport = props
    return null
  }
}))
vi.mock('components/hook/use-browser-navigation', () => ({
  useBrowserNavigation: () => ({
    currentUrl: 'https://changelog.com/podcast/600',
    details: { activeTab: mocks.activeTab },
    toolbar: {},
    handleWindowClick: () => {}
  })
}))
vi.mock('components/hook/use-referrer-policy', () => ({
  useReferrerPolicy: policy => {
    mocks.referrer = policy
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
vi.mock('components/patterns/OptionToggles/OptionToggles', () => ({
  OptionToggles: ({ onToggle }) => {
    mocks.toggle = onToggle
    return null
  }
}))
vi.mock('helpers/gtag', () => ({ trackEvent: () => {} }))

const { Hero } = await import(
  '../../../../../../src/components/pages/media/hero'
)

const URL = 'https://changelog.com/podcast/600'

let root

const toggle = (name, checked) => act(async () => mocks.toggle(name, checked))

const mount = async () => {
  root = createHeadlessRoot()
  await act(async () => root.render(createElement(Hero)))
}

beforeEach(async () => {
  mocks.activeTab = 'browser'
  mocks.fetchMedia = vi.fn()
  await mount()
})

afterEach(async () => {
  await act(async () => root.unmount())
  vi.unstubAllGlobals()
})

describe('media hero', () => {
  test('starts from the saved video without a request or a referrer', () => {
    expect(mocks.viewport.result.url).toBe(
      'https://x.com/SpaceX/status/1732824684683784516'
    )
    expect(mocks.viewport.kinds).toEqual(['video', 'audio'])
    expect(mocks.referrer).toBe('no-referrer')
    expect(mocks.fetchMedia).not.toHaveBeenCalled()
  })

  test('a toggle reads the page again with the new options', async () => {
    await toggle('meta', false)
    expect(mocks.fetchMedia).toHaveBeenCalledWith(URL, {
      options: { video: true, audio: true, meta: false },
      needsResponseDetails: false
    })
  })

  test('a toggle with a response tab open asks for a live response', async () => {
    mocks.activeTab = 'headers'
    await act(async () => root.render(createElement(Hero, { key: 'headers' })))
    await toggle('meta', false)
    await toggle('meta', true)
    expect(mocks.fetchMedia).toHaveBeenLastCalledWith(URL, {
      options: { video: true, audio: true, meta: true },
      needsResponseDetails: true
    })
  })

  test('turning both kinds off hands the empty choice to the fetch', async () => {
    await toggle('video', false)
    await toggle('audio', false)
    expect(mocks.fetchMedia).toHaveBeenCalledTimes(2)
    expect(mocks.fetchMedia.mock.lastCall[1].options).toEqual(
      expect.objectContaining({ video: false, audio: false })
    )
    expect(mocks.viewport.kinds).toEqual([])
  })

  test('leaving the page aborts the request in flight', async () => {
    const abort = vi.fn()
    mocks.fetchState.abortRef.current = { abort }
    await act(async () => root.unmount())
    expect(abort).toHaveBeenCalled()
  })
})
