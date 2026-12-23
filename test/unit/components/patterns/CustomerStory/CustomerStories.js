import React from 'react'
import { describe, expect, test, vi } from 'vitest'

import { CustomerStories } from '../../../../../src/components/patterns/CustomerStory/CustomerStories'
import { renderStyles } from '../../../../utils/render-styles'
import { layout } from '../../../../../src/theme'

const ACCENT = '#123456'

vi.mock('components/elements/Subhead', async () => {
  const { Children } = await import('react')
  const { styleOf } = await import('../../../../utils/style-of')
  return {
    default: ({ children }) => (
      <h2
        data-accent={styleOf(
          Children.toArray(children).find(child => child.props?.css)?.props.css
        )}
      >
        {children}
      </h2>
    )
  }
})
vi.mock('components/elements/Text', async () => {
  const { styleOf } = await import('../../../../utils/style-of')
  return {
    default: ({ css, children }) => (
      <div data-style={styleOf(css)}>{children}</div>
    )
  }
})

const render = slugs =>
  renderStyles(
    <CustomerStories slugs={slugs} accent={ACCENT} eventLocation='LinkPreview'>
      Two short reads.
    </CustomerStories>
  )

describe('CustomerStories', () => {
  test('links every story in order and reports where it was clicked', () => {
    const { html } = render(['luckynote', 'mymahi'])
    const links = Array.from(html.matchAll(/<a [^>]*>/g), ([tag]) => [
      tag.match(/href="([^"]*)"/)[1],
      tag.match(/data-event-location="([^"]*)"/)[1],
      tag.match(/data-event-name="([^"]*)"/)[1]
    ])

    expect(links).toEqual([
      [
        '/use-cases/customers/luckynote',
        'LinkPreview',
        'Customer Story Luckynote'
      ],
      ['/use-cases/customers/mymahi', 'LinkPreview', 'Customer Story MyMahi']
    ])
    expect(html).toContain('Two short reads.')
  })

  test('paints the headline and every story link with the accent', () => {
    const { html } = render(['mymahi', 'luckynote'])
    const painted = `&quot;color&quot;:&quot;${ACCENT}&quot;`

    expect(html.split(painted)).toHaveLength(4)
  })

  test.each([
    [2, ['mymahi', 'luckynote'], layout.normal],
    [3, ['mymahi', 'luckynote', 'techtailors'], layout.large]
  ])(
    'gives %i stories one column each from tablet width',
    (columns, slugs, maxWidth) => {
      const { css } = render(slugs)

      expect(css).toContain(`max-width:${maxWidth}`)
      expect(css).toMatch(
        new RegExp(
          `@media \\(min-width:\\s*768px\\)\\{[^@]*repeat\\(${columns}, 1fr\\)`
        )
      )
    }
  )

  test('fails the build on an unknown customer', () => {
    expect(() => render(['mymahi', 'nobody'])).toThrow()
  })
})
