import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { ServerStyleSheet, ThemeProvider } from 'styled-components'
import { describe, expect, test } from 'vitest'

import themeSpec from '../../../../../../src/theme'

import SeoCodeSnippets from '../../../../../../src/components/patterns/MultiCodeEditor/interactive/seo-code-snippets'
import { headingsOf } from '../../../../../utils/headings'
import { renderMarkup } from '../../../../../utils/render-markup'

const CODE_SNIPPETS = {
  cURL: 'curl -G https://api.microlink.io',
  JavaScript: 'await microlink.metadata(url)',
  Python: 'requests.get(endpoint)'
}

const markup = renderMarkup(
  <SeoCodeSnippets
    codeSnippets={CODE_SNIPPETS}
    url='https://example.com'
    mqlOpts={{ screenshot: true }}
  />
)

describe('SeoCodeSnippets', () => {
  test('adds no headings to the page', () => {
    expect(headingsOf(markup)).toEqual([])
  })

  test.each(Object.entries(CODE_SNIPPETS))(
    'labels and describes the %s example',
    (language, code) => {
      const example = markup
        .match(/<section[\s\S]*?<\/section>/g)
        .find(section => section.includes(code))

      expect(example).toContain(`<p>${language} Microlink API example</p>`)
      expect(example).toContain('itemscope=""')
      expect(example).toContain(
        'itemType="https://schema.org/SoftwareSourceCode"'
      )
      expect(example).toContain(
        `<meta itemProp="programmingLanguage" content="${language}"/>`
      )
      expect(example).toMatch(/<code itemProp="text" class="language-[^"]+">/)
    }
  )

  test('clips its content with a doubled selector, so neither a long snippet line nor a parent `& > div` rule can widen the page', () => {
    const sheet = new ServerStyleSheet()
    try {
      renderToStaticMarkup(
        sheet.collectStyles(
          <ThemeProvider theme={themeSpec}>
            <SeoCodeSnippets
              codeSnippets={{ cURL: `curl ${'a'.repeat(20000)}` }}
              url='https://example.com'
              mqlOpts={{}}
            />
          </ThemeProvider>
        )
      )
      const css = sheet.getStyleTags()
      const hidden = css.match(/(\.[\w-]+)\1\{([^}]*)\}/)
      expect(hidden).not.toBeNull()
      expect(hidden[2]).toMatch(/overflow:hidden/)
      expect(hidden[2]).toMatch(/width:1px/)
      expect(hidden[2]).toMatch(/clip:rect\(0,\s*0,\s*0,\s*0\)/)
      expect(css).not.toMatch(/overflow:visible/)
    } finally {
      sheet.seal()
    }
  })
})
