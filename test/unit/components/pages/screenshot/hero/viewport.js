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

const rulesOf = (attributes, css) => {
  const className = attributes.match(/class="[^"]*?([\w-]+)"/)[1]
  return css.match(new RegExp(`\\.${className}\\{([^}]*)\\}`))[1]
}

const scrollerOf = ({ html, css }) => {
  const [, attributes, inner] = html.match(/<div([^>]*)>(<img[^>]*>)<\/div>/)
  return { attributes, inner, rules: rulesOf(attributes, css) }
}

const imageRulesOf = ({ html, css }) =>
  rulesOf(html.match(/<img([^>]*)>/)[1], css)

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

  test('the scroller draws its focus ring inside the clipped frame', () => {
    const { html, css } = render({ isFullPage: true })
    const [, attributes] = html.match(/<div([^>]*)><img/)
    const className = attributes.match(/class="[^"]*?([\w-]+)"/)[1]
    expect(css).toMatch(
      new RegExp(`\\.${className}:focus-visible\\{outline-offset:-2px;?\\}`)
    )
  })

  test('a viewport image covers the frame, a full page one keeps its height', () => {
    const viewport = imageRulesOf(render({ isFullPage: false }))
    expect(viewport).toContain('position:absolute')
    expect(viewport).toContain('object-fit:cover')
    const fullPage = imageRulesOf(render({ isFullPage: true }))
    expect(fullPage).toContain('height:auto')
    expect(fullPage).not.toContain('position:absolute')
  })

  test('the image stays blurred until it loads', () => {
    expect(imageRulesOf(render({ imgVisible: false }))).toContain(
      'filter:blur(6px)'
    )
    expect(imageRulesOf(render({ imgVisible: true }))).toContain(
      'filter:blur(0px)'
    )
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
