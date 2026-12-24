import React from 'react'
import { describe, expect, test } from 'vitest'

import { PreviewPane } from '../../../../../src/components/pages/embed-url/tool/preview-pane'
import { renderMarkup } from '../../../../utils/render-markup'

const WIDGET = '<blockquote class="post">A post</blockquote>'

const render = props => renderMarkup(<PreviewPane {...props} />)

describe('PreviewPane', () => {
  test.each([
    ['without scripts', []],
    ['with scripts', [{ src: 'https://widget.example/a.js' }]]
  ])('shows a provider widget %s in its own document', (_, scripts) => {
    const html = render({ html: WIDGET, hasIframe: true, scripts })
    expect(html).not.toContain(WIDGET)
    expect(html).not.toMatch(/srcdoc/i)
    expect(html).toContain('src="data:text/html')
  })

  test('draws the editable card in the page', () => {
    expect(
      render({ html: '<a data-element="frame">Card</a>', hasIframe: false })
    ).toContain('<a data-element="frame">Card</a>')
  })
})
