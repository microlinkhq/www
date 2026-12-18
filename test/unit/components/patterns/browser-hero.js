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
vi.mock('components/elements/Button/Button', () => ({
  Button: () => null
}))
vi.mock('components/patterns/SignupLink', () => ({
  SignupLink: ({ component, children }) =>
    createElement('signup', { 'data-button': component === Button }, children)
}))
vi.mock('components/patterns/ArrowLink', () => ({
  default: ({ href, children }) => createElement('a', { href }, children)
}))

const { Button } = await import('components/elements/Button/Button')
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

test('signs up through a button, beside an arrow link to the docs', () => {
  const html = render({ title: 'T', secondaryHref: '/docs' })
  expect(html).toContain('<signup data-button="true">Get your free API key')
  expect(html).toContain('<a href="/docs">Read the docs</a>')
})
