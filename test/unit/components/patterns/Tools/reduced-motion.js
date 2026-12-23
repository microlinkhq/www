import React from 'react'
import { describe, expect, test } from 'vitest'

import { AdvancedToggle } from '../../../../../src/components/patterns/Tools/AdvancedToggle'
import { SpinningLoader } from '../../../../../src/components/patterns/Tools/SpinningLoader'
import { renderStyles } from '../../../../utils/render-styles'

const REDUCED = /@media \(prefers-reduced-motion:\s?reduce\)\{[^}]*/g

const reducedRules = element =>
  (renderStyles(element).css.match(REDUCED) || []).join(' ')

describe('reduced motion', () => {
  test('the advanced toggle stops turning its chevron', () => {
    expect(reducedRules(<AdvancedToggle />)).toMatch(/svg\{transition:\s?none/)
  })

  test('the spinner stands still', () => {
    expect(reducedRules(<SpinningLoader />)).toMatch(/animation:\s?none/)
  })
})
