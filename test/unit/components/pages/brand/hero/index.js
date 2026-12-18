import { act, createElement } from 'react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import { createHeadlessRoot } from '../../../../../utils/headless-root'

const mocks = vi.hoisted(() => ({
  fetchBrand: null,
  fetchState: null,
  toggle: null,
  viewport: null
}))

vi.mock(
  '../../../../../../src/components/pages/brand/hero/use-fetch-brand',
  () => ({
    brandSnippets: () => ({}),
    useFetchBrand: state => {
      mocks.fetchState = state
      return mocks.fetchBrand
    }
  })
)
vi.mock('../../../../../../src/components/pages/brand/hero/viewport', () => ({
  Viewport: props => {
    mocks.viewport = props
    return null
  }
}))
vi.mock('components/hook/use-browser-navigation', () => ({
  useBrowserNavigation: () => ({
    currentUrl: 'https://stripe.com',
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
  '../../../../../../src/components/pages/brand/hero'
)

const GROUPS = ['logo', 'colors', 'typography', 'components', 'layout']

let root

const toggle = (name, checked) => act(async () => mocks.toggle(name, checked))

beforeEach(async () => {
  mocks.fetchBrand = vi.fn()
  root = createHeadlessRoot()
  await act(async () => root.render(createElement(Hero)))
})

afterEach(async () => {
  await act(async () => root.unmount())
  vi.unstubAllGlobals()
})

describe('brand hero', () => {
  test('starts from the saved answer for every group', () => {
    expect(mocks.viewport.result.url).toBe('https://stripe.com')
    expect(mocks.viewport.result.groups).toEqual(GROUPS)
    expect(mocks.fetchBrand).not.toHaveBeenCalled()
  })

  test('a toggle reads the page again with the new options', async () => {
    await toggle('logo', false)
    expect(mocks.fetchBrand).toHaveBeenCalledWith('https://stripe.com', {
      options: expect.objectContaining({ logo: false, colors: true })
    })
    expect(mocks.viewport.groups).toEqual(GROUPS.slice(1))
  })

  test('turning the last group off hands the empty choice to the fetch', async () => {
    for (const name of GROUPS) await toggle(name, false)
    expect(mocks.fetchBrand).toHaveBeenCalledTimes(GROUPS.length)
    expect(mocks.fetchBrand.mock.lastCall[1].options).toEqual(
      expect.objectContaining(
        Object.fromEntries(GROUPS.map(name => [name, false]))
      )
    )
    expect(mocks.viewport.groups).toEqual([])
  })

  test('leaving the page aborts the request in flight', async () => {
    const abort = vi.fn()
    mocks.fetchState.abortRef.current = { abort }
    await act(async () => root.unmount())
    expect(abort).toHaveBeenCalled()
  })
})
