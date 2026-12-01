import { describe, expect, test } from 'vitest'

import {
  getClosestAspectRatioOption,
  getHeightFromWidth,
  getWidthFromHeight,
  parseAspectRatio
} from '../../../../../../../src/components/pages/screenshot/tool/viewport/aspect-ratio'

describe('aspect ratio', () => {
  test('reads a ratio', () => {
    expect(parseAspectRatio('4:3')).toBe(4 / 3)
    expect(parseAspectRatio('9:19.5')).toBe(9 / 19.5)
  })

  test.each([undefined, '', 'wide', '16', '16:0', '16:-9'])(
    'uses 16:9 for %j',
    value => {
      expect(parseAspectRatio(value)).toBe(16 / 9)
    }
  )

  test.each([
    [1920, 1080, '16:9'],
    [1024, 768, '4:3'],
    [768, 1024, '3:4'],
    [1080, 1920, '9:16'],
    [393, 852, '9:19.5'],
    [500, 500, '1:1']
  ])('matches %i by %i to %s', (width, height, option) => {
    expect(getClosestAspectRatioOption(width, height)).toBe(option)
  })

  test('rounds the other side and never goes below one pixel', () => {
    expect(getHeightFromWidth(1000, 16 / 9)).toBe('563')
    expect(getWidthFromHeight(1000, 16 / 9)).toBe('1778')
    expect(getHeightFromWidth(0.1, 16 / 9)).toBe('1')
    expect(getWidthFromHeight(0.1, 9 / 16)).toBe('1')
  })
})
