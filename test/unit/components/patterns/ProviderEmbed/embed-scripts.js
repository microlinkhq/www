import { describe, expect, test } from 'vitest'

import { getResultPreview } from '../../../../../src/components/pages/embed-url/result-preview'

const HTML = '<blockquote>A post</blockquote>'

describe('the embed HTML the tool copies', () => {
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
