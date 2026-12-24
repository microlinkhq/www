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
