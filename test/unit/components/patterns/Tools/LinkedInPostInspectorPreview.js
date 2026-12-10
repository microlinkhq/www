import React from 'react'
import { describe, expect, test } from 'vitest'

import { renderMarkup } from '../../../../utils/render-markup'
import LinkedInPostInspectorPreview from '../../../../../src/components/patterns/Tools/LinkedInPostInspectorPreview'

describe('LinkedInPostInspectorPreview', () => {
  test('marks the present tags with a check and the missing one with a cross', () => {
    const html = renderMarkup(<LinkedInPostInspectorPreview />)
    expect(html.match(/lucide-check/g)).toHaveLength(2)
    expect(html.match(/lucide-x/g)).toHaveLength(1)
    expect(html).toMatch(/lucide-x[\s\S]*?og:url/)
  })
})
