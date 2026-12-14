import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { ServerStyleSheet, ThemeProvider } from 'styled-components'
import { describe, expect, test } from 'vitest'

import { Popover } from '../../../../../../src/components/pages/home/hero/connect-menu-chrome'
import themeSpec, { breakpoints } from '../../../../../../src/theme'

const popoverCss = () => {
  const sheet = new ServerStyleSheet()
  try {
    renderToStaticMarkup(
      sheet.collectStyles(
        <ThemeProvider theme={themeSpec}>
          <Popover />
        </ThemeProvider>
      )
    )
    return sheet.getStyleTags().replace(/\s+/g, '')
  } finally {
    sheet.seal()
  }
}

const mediaBlocks = (css, minWidth) => {
  const opener = new RegExp(`@media(?:screenand)?\\(min-width:${minWidth}\\)`)
  return css
    .split(opener)
    .slice(1)
    .map(rest => rest.slice(0, rest.indexOf('}}') + 2))
    .join('')
}

describe('hero connect popover placement', () => {
  test('centers under the trigger on phones, so a wrapped trigger never pushes it off the left edge', () => {
    const css = popoverCss()
    const base = css.slice(0, css.indexOf('@media'))
    expect(base).toContain('left:50%')
    expect(base).toContain('right:auto')
    expect(base).toContain('translate:-50%0')
  })

  test('aligns to the trigger right edge from the first breakpoint up', () => {
    const wide = mediaBlocks(popoverCss(), breakpoints[0])
    expect(wide).toContain('left:auto')
    expect(wide).toContain('right:0')
    expect(wide).toContain('translate:none')
  })

  test('never grows wider than the viewport minus a margin', () => {
    expect(popoverCss()).toContain('max-width:calc(100vw-')
  })
})
