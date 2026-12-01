import React from 'react'
import { expect, test, vi } from 'vitest'

import { H3, H4, H5 } from '../../../../src/components/markdown'
import { headingsOf } from '../../../utils/headings'
import { renderMarkup } from '../../../utils/render-markup'

vi.mock('helpers/template', () => ({ template: code => code }))

test.each([
  ['H5', H5, { forwardedAs: 'h2' }, 2],
  ['H4', H4, { forwardedAs: 'h3' }, 3],
  ['H3', H3, {}, 3]
])(
  '%s renders the level the docs checker reads',
  (_, Heading, props, level) => {
    const markup = renderMarkup(<Heading {...props}>Section</Heading>)
    expect(headingsOf(markup)).toEqual([{ level, text: 'Section' }])
  }
)
