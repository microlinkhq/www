import { describe, expect, test } from 'vitest'

import { colors } from '../../../src/theme'
import { progressiveBand } from '../../../src/helpers/progressive-band'

describe('progressiveBand', () => {
  test('steps one hue from its darkest shade to its lightest', () => {
    expect(progressiveBand('orange')).toBe(
      `radial-gradient(circle at center right, ${colors.orange9} 0%, ${colors.orange9} 48%, ${colors.orange8} 48%, ${colors.orange8} 52%, ${colors.orange7} 52%, ${colors.orange7} 65%, ${colors.orange6} 65%, ${colors.orange6} 79%, ${colors.orange5} 79%, ${colors.orange5} 100%)`
    )
  })

  test('refuses a hue the theme does not have', () => {
    expect(() => progressiveBand('teal-ish')).toThrow(TypeError)
  })
})
