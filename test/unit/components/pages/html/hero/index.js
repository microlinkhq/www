import { act, createElement } from 'react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import { createHeadlessRoot } from '../../../../../utils/headless-root'

const mocks = vi.hoisted(() => ({
  fetchHtml: null,
  fetchState: null,
  toggle: null,
  toolbar: null,
  viewport: null
}))

vi.mock(
  '../../../../../../src/components/pages/html/hero/use-fetch-html',
  () => ({
    htmlSnippets: () => ({}),
    useFetchHtml: state => {
      mocks.fetchState = state
      return mocks.fetchHtml
    }
  })
)
vi.mock('../../../../../../src/components/pages/html/hero/viewport', () => ({
  Viewport: props => {
    mocks.viewport = props
    return null
  }
}))
vi.mock('components/hook/use-browser-navigation', () => ({
  useBrowserNavigation: () => ({
    currentUrl: 'https://vercel.com',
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
  BrowserToolbar: props => {
    mocks.toolbar = props
    return null
  }
}))
vi.mock('components/patterns/OptionToggles/OptionToggles', () => ({
  OptionToggles: ({ onToggle }) => {
    mocks.toggle = onToggle
    return null
  }
}))
vi.mock('helpers/gtag', () => ({ trackEvent: () => {} }))

const { Hero } = await import(
  '../../../../../../src/components/pages/html/hero'
)

let root

const toggle = (name, checked) => act(async () => mocks.toggle(name, checked))

beforeEach(async () => {
  mocks.fetchHtml = vi.fn()
  root = createHeadlessRoot()
  await act(async () => root.render(createElement(Hero)))
})

afterEach(async () => {
  await act(async () => root.unmount())
  vi.unstubAllGlobals()
})

describe('html hero', () => {
  test('starts from the saved rendered HTML without a request', () => {
    expect(mocks.viewport.result.url).toBe('https://vercel.com')
    expect(mocks.viewport.result.html).toMatch(/^<!DOCTYPE html>/)
    expect(mocks.viewport.result.bytes).toBeGreaterThan(
      mocks.viewport.result.html.length
    )
    expect(mocks.fetchHtml).not.toHaveBeenCalled()
  })

  test('the toolbar shows the request the hero sends', () => {
    expect(mocks.toolbar.apiUrl).toBe(
      'https://api.microlink.io?url=https%3A%2F%2Fvercel.com&data.html.attr=html&meta=false&prerender'
    )
  })

  test('a toggle reads the page again with the new options', async () => {
    await toggle('main', true)
    expect(mocks.fetchHtml).toHaveBeenCalledWith('https://vercel.com', {
      options: { javascript: true, main: true, idle: false }
    })
    expect(mocks.toolbar.apiUrl).toContain('data.html.selector=main')
  })

  test('leaving the page aborts the request in flight', async () => {
    const abort = vi.fn()
    mocks.fetchState.abortRef.current = { abort }
    await act(async () => root.unmount())
    expect(abort).toHaveBeenCalled()
  })
})
