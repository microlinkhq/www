import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { ServerStyleSheet, ThemeProvider } from 'styled-components'
import { describe, expect, test } from 'vitest'

import themeSpec from '../../../../../../src/theme'
import { Viewport } from '../../../../../../src/components/pages/screenshot/hero/viewport'

const noop = () => {}

const render = props => {
  const sheet = new ServerStyleSheet()
  try {
    const html = renderToStaticMarkup(
      sheet.collectStyles(
        <ThemeProvider theme={themeSpec}>
          <Viewport
            imgKey={0}
            screenshotSrc='https://example.com/shot.png'
            imgVisible
            setImgVisible={noop}
            isLoading
            setIsLoading={noop}
            hasImageRef={{ current: true }}
            awaitingSrcRef={{ current: null }}
            isSaved
            details={{ tabsId: 'tabs', activeTab: 'browser' }}
            setError={noop}
            {...props}
          />
        </ThemeProvider>
      )
    )
    return { html, css: sheet.getStyleTags() }
  } finally {
    sheet.seal()
  }
}

const scrollerOf = ({ html, css }) => {
  const [, attributes, inner] = html.match(/<div([^>]*)>(<img[^>]*>)<\/div>/)
  const className = attributes.match(/class="[^"]*?([\w-]+)"/)[1]
  const rules = css.match(new RegExp(`\\.${className}\\{([^}]*)\\}`))[1]
  return { attributes, inner, rules }
}

describe('screenshot viewport', () => {
  test('a viewport screenshot is clipped, never scrollable', () => {
    const scroller = scrollerOf(render({ isFullPage: false }))
    expect(scroller.rules).toContain('overflow-y:hidden')
    expect(scroller.attributes).not.toContain('tabindex')
    expect(scroller.attributes).not.toContain('role')
  })

  test('a full page screenshot scrolls, by keyboard too', () => {
    const scroller = scrollerOf(render({ isFullPage: true }))
    expect(scroller.rules).toContain('overflow-y:auto')
    expect(scroller.rules).toContain('overscroll-behavior:contain')
    expect(scroller.attributes).toContain('tabindex="0"')
    expect(scroller.attributes).toContain('role="region"')
    expect(scroller.attributes).toContain('aria-label="Full page screenshot"')
  })

  test('only the image scrolls: labels and the spinner stay in the frame', () => {
    const rendered = render({ isFullPage: true })
    const { inner } = scrollerOf(rendered)
    expect(inner).toMatch(/^<img /)
    expect(rendered.html).toContain('Saved example')
    expect(rendered.html).toContain('role="status"')
    expect(inner).not.toContain('Saved example')
  })
})
