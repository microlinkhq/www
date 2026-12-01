import React from 'react'
import { expect, test } from 'vitest'

import Caption from '../../../src/components/patterns/Caption/Caption'
import { compileCssProp } from '../../utils/compile-css-prop'
import { renderMarkup } from '../../utils/render-markup'

const { default: CompiledCaption } = compileCssProp({ default: Caption })

test.each([
  ['changes the tag with a css prop', { css: { color: 'red' } }, 'p'],
  ['leaves the tag alone without a css prop', {}, 'h3']
])('forwardedAs %s', (_, props, tag) => {
  const markup = renderMarkup(
    <CompiledCaption forwardedAs='p' {...props}>
      Lead
    </CompiledCaption>
  )
  expect(markup).toMatch(new RegExp(`<${tag}\\b[^>]*>Lead</${tag}>`))
})
