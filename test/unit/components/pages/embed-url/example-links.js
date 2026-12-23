import React from 'react'
import { describe, expect, test } from 'vitest'

import { EmbedTool } from '../../../../../src/components/pages/embed-url/EmbedTool'
import { renderMarkup } from '../../../../utils/render-markup'

describe('EmbedTool example links', () => {
  test('offers URLs to try when it starts empty', () => {
    expect(renderMarkup(<EmbedTool />)).toContain('Try:')
  })

  test('offers none when a page gives it a URL', () => {
    expect(
      renderMarkup(<EmbedTool initialUrl='https://youtu.be/abc' />)
    ).not.toContain('Try:')
  })
})
