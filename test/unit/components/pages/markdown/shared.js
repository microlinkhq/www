import React from 'react'
import { describe, expect, test } from 'vitest'

import { SAVED_EXAMPLE } from '../../../../../src/components/pages/markdown/saved-example'
import { highlightMarkdown } from '../../../../../src/components/pages/markdown/shared'
import { renderMarkup } from '../../../../utils/render-markup'

const highlight = markdown =>
  renderMarkup(<pre>{highlightMarkdown(markdown)}</pre>)

describe('highlighting frontmatter', () => {
  test('a rule after the table of contents does not start it', () => {
    expect(SAVED_EXAMPLE.markdown).toContain('\n---\n')
    expect(highlight(SAVED_EXAMPLE.markdown)).not.toContain('md-meta')
  })

  test('only the lines between the first two fences are metadata', () => {
    const html = highlight('---\ntitle: Example\n---\n\nnote: text\n\n---')
    expect(html.split('md-meta-fence')).toHaveLength(3)
    expect(html.split('md-meta-key')).toHaveLength(2)
    expect(html).toContain('<span class="md-meta-key">title</span>')
  })
})
