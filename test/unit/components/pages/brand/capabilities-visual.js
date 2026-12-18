import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { ThemeProvider } from 'styled-components'
import { expect, test, vi } from 'vitest'

import theme from '../../../../../src/theme'
import SAVED_BRAND from '../../../../../src/components/pages/brand/hero/saved-brand.json'

vi.mock('components/patterns/ProductStory/demo-card', () => ({
  DemoCard: ({ url, footer, children }) => [url, children, footer]
}))

const { BrandCapabilitiesVisual } = await import(
  '../../../../../src/components/pages/brand/capabilities-visual'
)

test('shows an excerpt of the saved brand with arrays on one line', () => {
  const html = renderToStaticMarkup(
    createElement(
      ThemeProvider,
      { theme },
      createElement(BrandCapabilitiesVisual)
    )
  )
  const code = html
    .match(/<pre[^>]*>([\s\S]*)<\/pre>/)[1]
    .replaceAll('&quot;', '"')
    .replaceAll('&#x27;', "'")
  const { typography, components } = SAVED_BRAND.brand
  const { padding } = components.button.primary

  expect(html).toContain('stripe.com · brand')
  expect(code).toContain(`"padding": [${padding.join(', ')}]`)
  expect(JSON.parse(code)).toEqual({
    typography: { scale: { h1: typography.scale.h1 } },
    components: { button: { primary: components.button.primary } }
  })
})
