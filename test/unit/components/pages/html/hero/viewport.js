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
  '../../../../../../src/components/pages/html/hero/viewport'
)

const HTML = '<html><body><h1>Hello</h1></body></html>'

const render = props =>
  renderToStaticMarkup(
    createElement(
      ThemeProvider,
      { theme },
      createElement(Viewport, {
        result: { url: 'https://a.com', html: HTML, bytes: 2048 },
        details: {},
        ...props
      })
    )
  )

describe('html viewport', () => {
  test('shows the size and the highlighted source', () => {
    const html = render()
    expect(html).toContain('2.0 KB total')
    expect(html).toContain('Hello')
    expect(html).not.toContain('lines shown')
  })

  test('names how much is shown when the source is cut', () => {
    const long = `<html>${'<p>x</p>'.repeat(6000)}</html>`
    expect(
      render({ result: { url: 'https://a.com', html: long, bytes: 99999 } })
    ).toMatch(/[\d,]+ lines shown/)
  })

  test('an empty document explains itself once loaded', () => {
    const empty = { url: 'https://a.com', html: '', bytes: 0 }
    expect(render({ result: empty })).toContain('returned no HTML')
    expect(render({ result: empty, isLoading: true })).not.toContain(
      'returned no HTML'
    )
  })

  test('shows the error modal only with an error', () => {
    expect(render()).not.toContain('modal:')
    expect(render({ error: { message: 'boom' } })).toContain('modal:boom')
  })
})
