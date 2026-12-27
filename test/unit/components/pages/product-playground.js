import React from 'react'
import { describe, expect, test, vi } from 'vitest'

import { ToolPlayground } from '../../../../src/components/patterns/ToolPlayground'
import { renderMarkup, textOf } from '../../../utils/render-markup'
import { renderStyles } from '../../../utils/render-styles'
import { stylesIn } from '../../../utils/style-of'
import theme from '../../../../src/theme'

vi.mock('components/elements/Box', async () => {
  const { styleOf } = await import('../../../utils/style-of')
  return {
    default: ({ css, children }) => (
      <div data-box={styleOf(css)}>{children}</div>
    )
  }
})
vi.mock('components/elements/Container', async () => {
  const { styleOf } = await import('../../../utils/style-of')
  return {
    default: ({ css, children }) => (
      <section data-section={styleOf(css)}>{children}</section>
    )
  }
})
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
  [
    'scraping',
    [
      '/tools/image-extractor',
      '/tools/email-extractor',
      '/tools/phone-number-extractor'
    ]
  ],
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

  const columnOf = html =>
    stylesIn(html, 'data-box').find(style => style.includes('"flex"'))

  test.each([
    ['screenshot', theme.colors.red6, 'none'],
    ['markdown', theme.colors.orange7],
    ['metadata', '#3e55ff', 'none'],
    ['pdf', 'rgb(224, 0, 172)', 'none']
  ])('/%s pulses its own accent', async (page, accent, maxWidth) => {
    const { Playground } = await import(
      `../../../../src/components/pages/${page}/playground.js`
    )
    const { html, css } = renderStyles(<Playground />)

    expect(css.replaceAll(' ', '')).toContain(accent.replaceAll(' ', ''))
    if (maxWidth) expect(columnOf(html)).toContain(`"maxWidth":"${maxWidth}"`)
  })

  test('a playground without options is plain, blue and narrow', () => {
    const { html, css } = renderStyles(
      <ToolPlayground toolHrefs={['/tools/embed-url']} />
    )

    expect(css).toContain('#3e55ff')
    expect(columnOf(html)).toContain('"maxWidth":"720px"')
    expect(stylesIn(html, 'data-section')[0]).not.toContain('borderTop')
  })

  test('a highlighted playground sits on a bordered band', () => {
    const html = renderMarkup(
      <ToolPlayground toolHrefs={['/tools/embed-url']} highlighted />
    )

    expect(stylesIn(html, 'data-section')[0]).toContain(theme.colors.pinkest)
  })
})
