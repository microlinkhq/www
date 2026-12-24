import { describe, expect, test } from 'vitest'

import { getResultPreview } from '../../../../../src/components/pages/embed-url/result-preview'

const HTML = '<blockquote>A post</blockquote>'

describe('the embed HTML the tool copies', () => {
  test('writes each script that has an address, with what it asks for', () => {
    const { copyHtml } = getResultPreview({
      data: {
        iframe: {
          html: HTML,
          scripts: [
            { src: 'https://a.example/a.js', async: true, charset: 'utf-8' },
            { src: 'https://b.example/b.js?x="1"' },
            {},
            null
          ]
        }
      },
      config: {},
      useCard: false,
      editOverrides: {}
    })
    expect(copyHtml).toBe(
      `${HTML}<script src="https://a.example/a.js" async charset="utf-8"></script><script src="https://b.example/b.js?x=&quot;1&quot;"></script>`
    )
  })

  test.each([
    ['no list', undefined],
    ['an empty list', []]
  ])('is the provider markup alone when the response has %s', (_, scripts) => {
    const { copyHtml } = getResultPreview({
      data: { iframe: { html: HTML, scripts } },
      config: {},
      useCard: false,
      editOverrides: {}
    })
    expect(copyHtml).toBe(HTML)
  })
})
