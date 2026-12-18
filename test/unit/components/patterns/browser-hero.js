import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { ThemeProvider } from 'styled-components'
import { expect, test, vi } from 'vitest'

import theme from '../../../../src/theme'

vi.mock('components/patterns/ProductStory', () => ({
  Caption: ({ children }) => children,
  Heading: ({ children }) => children,
  CENTERED_TO_LEFT: 'left',
  CENTERED_TO_START: 'left'
}))
vi.mock('components/patterns/SignupLink', () => ({
  SignupLink: ({ children }) => children
}))
vi.mock('components/elements/Link', () => ({
  Link: ({ href, children }) => createElement('a', { href }, children)
}))

const { BrowserHero } = await import(
  '../../../../src/components/patterns/BrowserHero/BrowserHero'
)

const render = intro =>
  renderToStaticMarkup(
    createElement(
      ThemeProvider,
      { theme },
      createElement(BrowserHero, { intro }, 'window')
    )
  )

test('links to the secondary page only when there is one', () => {
  expect(render({ title: 'T' })).not.toContain('<a ')
  expect(render({ title: 'T', secondaryHref: '/docs' })).toContain(
    'href="/docs"'
  )
})
