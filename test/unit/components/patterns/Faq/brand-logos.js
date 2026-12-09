import React from 'react'
import { describe, expect, test } from 'vitest'

import { renderMarkup } from '../../../../utils/render-markup'
import Faq from '../../../../../src/components/patterns/Faq/Faq'

describe('Faq brand logos', () => {
  test('marks brands in answers only and keeps the question anchor', () => {
    const html = renderMarkup(
      <Faq
        title='FAQ'
        questions={[
          {
            question: 'Can I get YouTube video metadata?',
            answer: <div>Yes, and TikTok too.</div>
          }
        ]}
      />
    )
    expect(html).toContain('id="can-i-get-youtube-video-metadata"')
    expect(html).toContain('href="#can-i-get-youtube-video-metadata"')
    expect((html.match(/<svg[^>]*fill="#/g) || []).length).toBe(1)
    expect(html).toMatch(
      /<a href="#can-i-get-youtube-video-metadata"[^>]*>Can I get YouTube video metadata\?<\/a>/
    )
  })
})
