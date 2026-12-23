import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, test } from 'vitest'

import { MarkdownActions } from '../../../../../../src/components/pages/markdown/tool/preview/markdown-actions'

describe('markdown result actions', () => {
  test('Copy, Download and Edit are native buttons, so Tab, Enter and Space work', () => {
    const html = renderToStaticMarkup(<MarkdownActions />)
    const labels = [
      ...html.matchAll(/<button[^>]*type="button"[^>]*>(.*?)<\/button>/g)
    ].map(([, content]) => content.replace(/<[^>]*>/g, ''))

    expect(labels).toEqual(['Copy', 'Download', 'Edit'])
    expect(html).not.toContain('<a ')
  })
})
