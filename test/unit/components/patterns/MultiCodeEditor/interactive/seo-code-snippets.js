import React from 'react'
import { describe, expect, test } from 'vitest'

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
})
