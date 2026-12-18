import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { ThemeProvider } from 'styled-components'
import { describe, expect, test, vi } from 'vitest'

import theme from '../../../../src/theme'

vi.mock('components/elements/Box', () => ({
  default: ({ children, css, ...props }) =>
    createElement(
      'div',
      { ...props, 'data-css': JSON.stringify(css?.({ theme }) ?? css) },
      children
    )
}))
vi.mock('components/patterns/ApiError/ErrorModal', () => ({
  ErrorModal: () => null
}))
vi.mock('components/patterns/BrowserToolbar/BrowserDetails', () => ({
  BrowserDetails: () => null
}))
vi.mock('components/hook/use-error-modal-focus', () => ({
  useErrorModalFocus: () => {}
}))

const { HeroViewport } = await import(
  '../../../../src/components/patterns/BrowserHero/viewport'
)

const render = props =>
  renderToStaticMarkup(
    createElement(
      ThemeProvider,
      { theme },
      createElement(HeroViewport, { details: {}, ...props }, 'body')
    )
  )

describe('hero viewport', () => {
  test('dims the previous answer while the next one loads', () => {
    expect(render({ isLoading: true })).toContain('&quot;opacity&quot;:0.4')
    expect(render({ isLoading: false })).toContain('&quot;opacity&quot;:1')
  })

  test('lets the keyboard reach and name the scroll region', () => {
    const html = render({ label: 'Readable text' })
    expect(html).toContain('role="region"')
    expect(html).toContain('aria-label="Readable text"')
    expect(html).toContain('tabindex="0"')
  })

  test('puts the header above the content and the footer below it', () => {
    expect(render({ header: 'head|', footer: '|foot' })).toMatch(
      /head\|<div[^>]*>body<\/div>\|foot/
    )
  })
})
