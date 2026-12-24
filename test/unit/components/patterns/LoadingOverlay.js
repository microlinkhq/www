import React from 'react'
import { describe, expect, test } from 'vitest'

import { LoadingOverlay } from '../../../../src/components/patterns/LoadingOverlay'
import { colors } from '../../../../src/theme'
import { renderStyles } from '../../../utils/render-styles'

describe('LoadingOverlay', () => {
  test('dims what is under it only when asked', () => {
    expect(renderStyles(<LoadingOverlay dim />).css).toContain(
      `background:${colors.black60}`
    )
    expect(renderStyles(<LoadingOverlay />).css).toContain(
      'background:transparent'
    )
  })
})
