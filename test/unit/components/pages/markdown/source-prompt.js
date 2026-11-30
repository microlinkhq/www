import React, { createRef } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { ServerStyleSheet, ThemeProvider } from 'styled-components'
import { describe, expect, test } from 'vitest'

import themeSpec from '../../../../../src/theme'
import { CapSourceBar } from '../../../../../src/components/pages/markdown/capabilities/source-bar'
import { SourceToolbar } from '../../../../../src/components/pages/markdown/hero/source-toolbar'

const noop = () => {}

const render = element => {
  const sheet = new ServerStyleSheet()
  try {
    const html = renderToStaticMarkup(
      sheet.collectStyles(
        <ThemeProvider theme={themeSpec}>{element}</ThemeProvider>
      )
    )
    return {
      html,
      css: sheet.getStyleTags().replace(/<[^>]*>|\/\*.*?\*\//g, '')
    }
  } finally {
    sheet.seal()
  }
}

const promptOf = html =>
  html.match(
    /<span(?=[^>]*aria-hidden="true")[^>]*class="([^"]+)"[^>]*>(<span class="source-prompt__arrow">.*?Type any URL(?:<\/span>)?)<\/span>/
  )

const rulesFor = (css, matches) =>
  [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
    .filter(([, selectors]) => selectors.split(',').some(matches))
    .map(([, , declarations]) => declarations)
    .join(';')

const TOOLBARS = {
  hero: (
    <SourceToolbar
      ui={{}}
      navIndex={0}
      navStack={['https://example.com']}
      inputRef={createRef()}
      history={[]}
      displayValue='example.com'
      handleChange={noop}
    />
  ),
  capabilities: (
    <CapSourceBar
      capInputRef={createRef()}
      capDisplayValue='example.com'
      setCapUrl={noop}
    />
  )
}

describe.each(Object.entries(TOOLBARS))(
  'markdown %s source prompt',
  (_, toolbar) => {
    const { html, css } = render(toolbar)
    const [, className, children] = promptOf(html)
    const promptClasses = className.split(' ').map(name => `.${name}`)

    test('the wrapper does not paint its own copy of the animated arrow', () => {
      const wrapper = rulesFor(css, selector =>
        promptClasses.includes(selector.trim())
      )
      expect(wrapper).toContain('white-space:nowrap')
      expect(wrapper).not.toContain('background-clip:text')
    })

    test('the arrow and the label each paint their own gradient', () => {
      expect(children).toBe(
        '<span class="source-prompt__arrow">←</span><span class="source-prompt__label">Type any URL</span>'
      )
      for (const part of ['arrow', 'label']) {
        const rules = rulesFor(css, selector =>
          selector.trim().endsWith(`.source-prompt__${part}`)
        )
        expect(rules).toContain('background-image:linear-gradient')
        expect(rules).toContain('background-clip:text')
        expect(rules).toContain('-webkit-text-fill-color:transparent')
      }
    })
  }
)
