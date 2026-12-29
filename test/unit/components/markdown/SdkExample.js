import React from 'react'
import { describe, expect, test, vi } from 'vitest'

import { getSnippetHeight } from '../../../../src/components/patterns/MultiCodeEditor/interactive/editor-state'
import { htmlToMarkdown } from '../../../../src/helpers/html-to-markdown'
import { renderMarkup } from '../../../utils/render-markup'

vi.mock('helpers/gtag', () => ({ trackEvent: () => {} }))

const { SdkExample } = await import(
  '../../../../src/components/markdown/SdkExample'
)

const SNIPPET = `const [response] = await microlink.network(
  'https://quotes.toscrape.com/scroll',
  'https://quotes.toscrape.com/api/quotes*'
)

console.log(response.body.quotes.length) // 10`

const html = renderMarkup(
  <SdkExample
    mqlCode={{
      url: 'https://quotes.toscrape.com/scroll',
      meta: false,
      network: 'https://quotes.toscrape.com/api/quotes*'
    }}
  >
    <pre>
      <code className='language-js'>{`${SNIPPET}\n`}</code>
    </pre>
  </SdkExample>
)

describe('SdkExample', () => {
  test('its markdown page holds the written snippet once and nothing else', () => {
    const markdown = htmlToMarkdown({
      html,
      selectors: ['body'],
      url: 'https://microlink.io/docs/sdk/methods/network'
    })
    expect(markdown.trim()).toBe(`\`\`\`javascript\n${SNIPPET}\n\`\`\``)
  })

  test('is a named group, not an application region', () => {
    expect(html).toContain('role="group" aria-label="Runnable network example"')
    expect(html).not.toContain('role="application"')
  })

  test('is named without a method when the snippet calls none', () => {
    const unnamed = renderMarkup(
      <SdkExample mqlCode={{ url: 'https://example.com' }}>
        <pre>
          <code className='language-js'>{'await client.metadata(url)\n'}</code>
        </pre>
      </SdkExample>
    )
    expect(unnamed).toContain('aria-label="Runnable example"')
  })

  test('offers Run and no other language', () => {
    expect(html).toContain('aria-label="Execute code"')
    expect(html).not.toContain('Select programming language')
  })

  test('leaves the closing newline of the fence out of the editor', () => {
    const height = getSnippetHeight({ snippet: SNIPPET, isExpanded: false })
    expect(html).toContain(`height:${height}`)
  })

  test('grows with the snippet, so long examples do not scroll', () => {
    const heightOf = lines =>
      parseInt(
        getSnippetHeight({
          snippet: Array(lines).fill('a').join('\n'),
          isExpanded: false
        }),
        10
      )
    expect(heightOf(1)).toBe(180)
    expect(heightOf(40)).toBeGreaterThan(40 * 29)
  })
})
