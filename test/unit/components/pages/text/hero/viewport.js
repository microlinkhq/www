import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { ThemeProvider } from 'styled-components'
import { describe, expect, test, vi } from 'vitest'

import theme from '../../../../../../src/theme'

vi.mock('components/patterns/ApiError/ErrorModal', () => ({
  ErrorModal: ({ error }) => `modal:${error.message}`
}))
vi.mock('components/patterns/BrowserToolbar/BrowserDetails', () => ({
  BrowserDetails: () => null
}))
vi.mock('components/hook/use-error-modal-focus', () => ({
  useErrorModalFocus: () => {}
}))

const { Viewport } = await import(
  '../../../../../../src/components/pages/text/hero/viewport'
)

const STATS = { noun: 'paragraph', items: 2, words: 4, tokens: 5 }

const render = props =>
  renderToStaticMarkup(
    createElement(
      ThemeProvider,
      { theme },
      createElement(Viewport, {
        content: 'First one.\nSecond one.',
        stats: STATS,
        details: {},
        ...props
      })
    )
  )

describe('text viewport', () => {
  test('lays each paragraph out on its own', () => {
    const html = render()
    expect(html).toMatch(/<p[^>]*>First one\.<\/p><p[^>]*>Second one\.<\/p>/)
    expect(html).toContain('4 words · ~5 tokens · 2 paragraphs')
  })

  test('shows only what has streamed so far', () => {
    const html = render({ content: 'First' })
    expect(html).toContain('First</p>')
    expect(html).not.toContain('Second')
  })

  test('says so when no text matched', () => {
    const html = render({
      content: '',
      stats: { ...STATS, items: 0, words: 0, tokens: 0 }
    })
    expect(html).toContain('No readable text matched on this page.')
    expect(html).not.toContain('<article')
    expect(
      render({
        content: '',
        stats: { ...STATS, items: 0 },
        isLoading: true
      })
    ).not.toContain('No readable text matched')
  })

  test('dims while loading and shows the error modal only with an error', () => {
    expect(render({ isLoading: true })).toContain('aria-busy="true"')
    expect(render()).not.toContain('modal:')
    expect(render({ error: { message: 'boom' } })).toContain('modal:boom')
  })
})
