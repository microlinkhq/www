import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { ServerStyleSheet, ThemeProvider } from 'styled-components'
import { expect, test } from 'vitest'

import themeSpec from '../../../../../src/theme'
import { Layout } from '../../../../../src/components/pages/design-md/layout'
import stripe from '../../../../utils/fixtures/brand/stripe.com.json'

const cssOf = element => {
  const sheet = new ServerStyleSheet()
  try {
    renderToStaticMarkup(
      sheet.collectStyles(
        <ThemeProvider theme={themeSpec}>{element}</ThemeProvider>
      )
    )
    return sheet.getStyleTags()
  } finally {
    sheet.seal()
  }
}

test('the motion dot only moves when the visitor allows motion', () => {
  const css = cssOf(<Layout brand={stripe} />)
  const movement = css.indexOf('translateX(')
  expect(movement).toBeGreaterThan(-1)
  const guard = css.lastIndexOf('@media', movement)
  expect(css.slice(guard, movement)).toMatch(
    /^@media \(prefers-reduced-motion: ?no-preference\)\{[^}]*$/
  )
})

test('a pill radius copies the 9999px the token holds', () => {
  const html = renderToStaticMarkup(
    <ThemeProvider theme={themeSpec}>
      <Layout brand={stripe} />
    </ThemeProvider>
  )
  expect(html).toMatch(/aria-label="Copy radius full"[^>]*border-radius:9999px/)
})
