import React from 'react'
import { expect, test } from 'vitest'

import Box from '../../../../src/components/elements/Box'
import { colors } from '../../../../src/theme'
import { renderStyles } from '../../../utils/render-styles'

test('Box keeps its color prop next to its bg prop', () => {
  const { css } = renderStyles(<Box color='link' bg='white' />)

  expect(css).toContain(`color:${colors.link};`)
  expect(css).not.toContain('color:#000')
  expect(css).toContain(`background-color:${colors.white};`)
})
