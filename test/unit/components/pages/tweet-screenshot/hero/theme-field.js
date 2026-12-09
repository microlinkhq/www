import React from 'react'
import { describe, expect, test } from 'vitest'

import { renderMarkup } from '../../../../../utils/render-markup'
import { ThemeField } from '../../../../../../src/components/pages/tweet-screenshot/hero/theme-field'

describe('ThemeField', () => {
  test('offers each theme the screenshot helper accepts', () => {
    const html = renderMarkup(<ThemeField value='light' onChange={() => {}} />)
    expect(html).toContain('value="light"')
    expect(html).toContain('value="dark"')
    expect(html).toContain('Light')
    expect(html).toContain('Dark')
  })
})
