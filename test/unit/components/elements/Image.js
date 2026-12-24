import React from 'react'
import { expect, test } from 'vitest'

import Image from '../../../../src/components/elements/Image/Image'
import { renderStyles } from '../../../utils/render-styles'

test('Image lets its minimum props reach zero', () => {
  const { css } = renderStyles(
    <Image.Component src='/logo.png' minWidth={0} minH={0} />
  )

  expect(css).toContain('min-width:0px;')
  expect(css).toContain('min-height:0px;')
})
