import { getContrast } from 'polished'
import { describe, expect, test } from 'vitest'

import { brandTint, dominantColor } from 'helpers/brand-color'

const WCAG_AA = 4.5

const pixels = (...groups) =>
  Uint8ClampedArray.from(
    groups.flatMap(([count, ...rgba]) =>
      Array.from({ length: count }, () => rgba).flat()
    )
  )

describe('dominantColor', () => {
  test('picks the brand color over a larger black or white background', () => {
    expect(
      dominantColor(pixels([70, 0, 0, 0, 255], [30, 229, 9, 20, 255]))
    ).toBe('#e50914')
    expect(
      dominantColor(pixels([70, 255, 255, 255, 255], [30, 30, 215, 96, 255]))
    ).toBe('#1ed760')
  })

  test('picks the hue that covers the most when a logo has several', () => {
    expect(
      dominantColor(pixels([60, 66, 133, 244, 255], [40, 234, 67, 53, 255]))
    ).toBe('#4285f4')
  })

  test('counts reds on both sides of the hue wheel as one color', () => {
    const reds = [
      [30, 230, 0, 20, 255],
      [30, 230, 20, 0, 255]
    ]
    expect(dominantColor(pixels(...reds, [50, 0, 0, 230, 255]))).toBe('#e60a0a')
    expect(
      dominantColor(
        pixels(
          [30, 200, 0, 50, 255],
          [30, 200, 50, 0, 255],
          [50, 0, 0, 220, 255]
        )
      )
    ).toBe('#c81919')
  })

  test('keeps shades of one color together across a gradient', () => {
    expect(
      dominantColor(
        pixels(
          [30, 255, 60, 0, 255],
          [30, 255, 70, 0, 255],
          [40, 0, 0, 255, 255]
        )
      )
    ).toBe('#ff4100')
  })

  test('keeps greens together when neither shade outweighs another color', () => {
    const other = [40, 220, 20, 20, 255]
    expect(
      dominantColor(pixels([25, 0, 90, 0, 255], [25, 90, 240, 0, 255], other))
    ).toBe('#41c700')
    expect(dominantColor(pixels([25, 0, 90, 0, 255], other))).toBe('#dc1414')
    expect(dominantColor(pixels([25, 90, 240, 0, 255], other))).toBe('#dc1414')
  })

  test('keeps blues together when neither shade outweighs another color', () => {
    const other = [40, 220, 20, 20, 255]
    expect(
      dominantColor(pixels([25, 10, 0, 80, 255], [25, 100, 0, 250, 255], other))
    ).toBe('#4e00d1')
    expect(dominantColor(pixels([25, 10, 0, 80, 255], other))).toBe('#dc1414')
    expect(dominantColor(pixels([25, 100, 0, 250, 255], other))).toBe('#dc1414')
  })

  test('merges the shades on both sides of the middle one', () => {
    expect(
      dominantColor(
        pixels(
          [20, 255, 20, 0, 255],
          [20, 255, 64, 0, 255],
          [20, 255, 127, 0, 255],
          [50, 0, 0, 255, 255]
        )
      )
    ).toBe('#ff4600')
  })

  test('counts a pixel from half opacity up', () => {
    expect(dominantColor(pixels([10, 229, 9, 20, 127]))).toBe(null)
    expect(dominantColor(pixels([10, 229, 9, 20, 128]))).toBe('#e50914')
  })

  test('has no color for grayscale, transparent or empty icons', () => {
    expect(
      dominantColor(pixels([50, 255, 255, 255, 255], [50, 29, 29, 31, 255]))
    ).toBe(null)
    expect(dominantColor(pixels([100, 229, 9, 20, 0]))).toBe(null)
    expect(dominantColor(new Uint8ClampedArray())).toBe(null)
  })

  test('ignores a few stray colored pixels on a grayscale icon', () => {
    expect(
      dominantColor(pixels([99, 0, 0, 0, 255], [1, 229, 9, 20, 255]))
    ).toBe(null)
  })
})

describe('brandTint', () => {
  test.each(['#e50914', '#1ed760', '#ffe600', '#4285f4', '#00ffff', '#0a0a5c'])(
    '%s stays readable on its own tint',
    color => {
      const tint = brandTint(color)
      expect(getContrast(tint.color, tint.background)).toBeGreaterThanOrEqual(
        WCAG_AA
      )
      expect(tint.border).not.toBe(tint.background)
    }
  )

  test('keeps a color that is already readable', () => {
    expect(brandTint('#0a0a5c').color).toBe('#0a0a5c')
  })

  test('has no tint without a color', () => {
    expect(brandTint(null)).toBe(null)
  })
})
