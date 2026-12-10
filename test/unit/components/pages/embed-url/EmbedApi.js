import React from 'react'
import { describe, expect, test, vi } from 'vitest'

import { renderMarkup } from '../../../../utils/render-markup'
import EmbedApi from '../../../../../src/components/pages/embed-url/EmbedApi'

vi.mock(
  'components/patterns/MultiCodeEditor/MultiCodeEditorInteractive',
  () => ({
    default: ({ height, mqlCode }) => (
      <pre data-height={height}>{JSON.stringify(mqlCode)}</pre>
    )
  })
)

const MQL = { url: 'https://x.com/NASA/status/20', iframe: true }

describe('EmbedApi', () => {
  test('links to the docs and sizes the editor by default', () => {
    const html = renderMarkup(
      <EmbedApi
        title='Embed tweets from your code'
        caption='One API call.'
        mqlCode={MQL}
        docsHref='/docs/api/parameters/iframe'
      />
    )
    expect(html).toContain('Embed tweets from your code')
    expect(html).toContain('data-height="120"')
    expect(html).toMatch(
      /href="\/docs\/api\/parameters\/iframe"[^>]*>Read the docs/
    )
  })

  test('takes a custom link label and editor height', () => {
    const html = renderMarkup(
      <EmbedApi
        title='T'
        caption='C'
        mqlCode={MQL}
        docsHref='/use-cases/social-media/tweet-screenshots'
        docsLabel='Read the guide'
        height={160}
      />
    )
    expect(html).toContain('data-height="160"')
    expect(html).toContain('Read the guide')
    expect(html).not.toContain('Read the docs')
  })
})
