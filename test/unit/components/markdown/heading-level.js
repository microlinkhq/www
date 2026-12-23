import React from 'react'
import { expect, test, vi } from 'vitest'

import { H2, H3, H4, H5, H6 } from '../../../../src/components/markdown'
import { MarkdownContext } from '../../../../src/components/markdown/Context'
import { headingsOf } from '../../../utils/headings'
import { renderMarkup } from '../../../utils/render-markup'
import { renderStyles, rulesOf } from '../../../utils/render-styles'

vi.mock('helpers/template', () => ({ template: code => code }))

test.each([
  ['H5', H5, { forwardedAs: 'h2' }, 2],
  ['H4', H4, { forwardedAs: 'h3' }, 3],
  ['H3', H3, {}, 3],
  ['H2', H2, {}, 2],
  ['H6', H6, {}, 6]
])(
  '%s renders the level the docs checker reads',
  (_, Heading, props, level) => {
    const markup = renderMarkup(<Heading {...props}>Section</Heading>)
    expect(headingsOf(markup)).toEqual([{ level, text: 'Section' }])
  }
)

test.each([
  ['H2', H2],
  ['H6', H6]
])('%s is centered on blog pages only', (_, Heading) => {
  const rulesOn = isBlogPage =>
    rulesOf(
      renderStyles(
        <MarkdownContext.Provider value={{ isBlogPage }}>
          <Heading>Section</Heading>
        </MarkdownContext.Provider>
      ),
      'id="section"'
    )

  expect(rulesOn(true)).toContain('margin-left:auto;margin-right:auto;')
  expect(rulesOn(false)).not.toContain('margin-left:auto')
})
