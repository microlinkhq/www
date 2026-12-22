import React from 'react'
import { describe, expect, test, vi } from 'vitest'

import { renderMarkup, textOf } from '../../../utils/render-markup'

vi.mock('components/patterns/Tools/ToolCards', () => ({
  FeaturedToolCard: ({ href }) => <a href={href}>card</a>
}))

const PAGES = [
  [
    'screenshot',
    ['/tools/website-screenshot', '/tools/website-screenshot/bulk'],
    'See all the screenshot tools'
  ],
  ['markdown', ['/tools/url-to-markdown']],
  ['metadata', ['/tools/sharing-debugger']],
  ['pdf', ['/tools/website-to-pdf', '/tools/website-to-pdf/bulk'], 'Chrome']
]

const cardsOf = html =>
  Array.from(html.matchAll(/<a href="([^"]+)">card<\/a>/g), ([, href]) => href)

describe('product playground', () => {
  test.each(PAGES)(
    '/%s features its own tools in order',
    async (page, tools, footer = 'card') => {
      const { Playground } = await import(
        `../../../../src/components/pages/${page}/playground.js`
      )
      const html = renderMarkup(<Playground />)

      expect(textOf(html)).toContain('Try it live , right now')
      expect(cardsOf(html)).toEqual(tools)
      expect(html.slice(html.lastIndexOf('>card</a>'))).toContain(footer)
    }
  )
})
