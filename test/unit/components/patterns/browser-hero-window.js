import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { expect, test, vi } from 'vitest'

const mocks = vi.hoisted(() => ({ toolbar: null, frame: null }))

vi.mock('components/patterns/BrowserToolbar/BrowserToolbar', () => ({
  BrowserToolbar: props => {
    mocks.toolbar = props
    return null
  }
}))
vi.mock('components/patterns/BrowserToolbar/BrowserWindow', () => ({
  BrowserWindow: ({ children }) => children
}))

const { HeroWindow } = await import(
  '../../../../src/components/patterns/BrowserHero/HeroWindow'
)

test('hands the toolbar and the viewport the same request state', () => {
  const setError = () => {}
  const details = { activeTab: 'data' }
  const nerdStats = { stats: { 'x-cache-status': 'HIT' }, response: '{}' }

  renderToStaticMarkup(
    createElement(
      HeroWindow,
      {
        browser: { toolbar: { navIndex: 0 }, details },
        hero: {
          isLoading: true,
          error: { code: 'ERATE' },
          nerdStats,
          request: { setError }
        },
        apiUrl: 'https://api.microlink.io?url=x',
        snippets: { cURL: 'curl' },
        prompt: 'prompt'
      },
      frame => {
        mocks.frame = frame
        return null
      }
    )
  )

  expect(mocks.toolbar).toEqual({
    navIndex: 0,
    apiUrl: 'https://api.microlink.io?url=x',
    content: {
      headers: nerdStats.stats,
      snippets: { cURL: 'curl' },
      prompt: 'prompt',
      response: '{}'
    }
  })
  expect(mocks.frame).toEqual({
    isLoading: true,
    details,
    nerdStats,
    snippets: { cURL: 'curl' },
    prompt: 'prompt',
    error: { code: 'ERATE' },
    setError
  })
})
