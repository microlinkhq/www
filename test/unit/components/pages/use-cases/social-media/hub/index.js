import { describe, expect, test, vi } from 'vitest'

import { spansFullRow } from '../../../../../../../src/components/pages/use-cases/social-media/hub'

vi.mock('components/patterns/Layout', () => ({ default: () => null }))

describe('spansFullRow', () => {
  test('widens only the last card of an odd count', () => {
    expect([0, 1, 2, 3, 4].map(index => spansFullRow(index, 5))).toEqual([
      false,
      false,
      false,
      false,
      true
    ])
  })

  test('widens no card of an even count', () => {
    expect([0, 1, 2, 3].map(index => spansFullRow(index, 4))).toEqual([
      false,
      false,
      false,
      false
    ])
  })
})
