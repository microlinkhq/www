import React from 'react'
import { expect, test } from 'vitest'

import Svg from '../../../../src/components/elements/Svg'
import { colors } from '../../../../src/theme'
import { renderStyles } from '../../../utils/render-styles'

test('Svg keeps its color prop next to its bg prop', () => {
  const { css } = renderStyles(<Svg color='link' bg='white' />)

  expect(css).toContain(`color:${colors.link};`)
  expect(css).not.toContain('color:#000')
  expect(css).toContain(`background-color:${colors.white};`)
})

test.each(['minWidth', 'minW'])('Svg lets its %s prop reach zero', name => {
  const { css } = renderStyles(<Svg {...{ [name]: 0 }} />)

  expect(css).toContain('min-width:0px;')
})

test('Svg keeps a zero minimum at every breakpoint', () => {
  const { css } = renderStyles(<Svg minHeight={{ _: '320px', 1: 0 }} />)

  expect(css).toContain('min-height:320px;')
  expect(css).toContain('min-height:0px;')
})
