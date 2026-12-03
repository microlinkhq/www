import { describe, expect, test } from 'vitest'

import {
  describeImage,
  fitScale,
  statusMessage
} from '../../../../../../src/components/pages/html-to-image/tool/output-pane'

const STAGE = { width: 600, height: 500 }

describe('fitScale', () => {
  test('a landscape card is limited by the pane width', () => {
    expect(fitScale({ width: 1200, height: 630 }, STAGE)).toBe(0.5)
  })

  test('a portrait story is limited by the pane height, so it never overflows', () => {
    const scale = fitScale({ width: 1080, height: 1920 }, STAGE)
    expect(1920 * scale).toBeCloseTo(STAGE.height)
    expect(1080 * scale).toBeLessThan(STAGE.width)
  })

  test('a capture without a height fits the width and scrolls', () => {
    expect(fitScale({ width: 1200, height: null }, STAGE)).toBe(0.5)
  })

  test('small content is never upscaled', () => {
    expect(fitScale({ width: 300, height: 200 }, STAGE)).toBe(1)
  })

  test('an unmeasured pane hides the preview instead of guessing', () => {
    expect(
      fitScale({ width: 1200, height: 630 }, { width: 0, height: 0 })
    ).toBe(0)
  })
})

describe('describeImage', () => {
  test('formats the pixel size and the format', () => {
    expect(describeImage({ width: 2400, height: 1260, format: 'png' })).toBe(
      '2,400 × 1,260 px · PNG'
    )
  })

  test('a capture without a height reports only its width', () => {
    expect(describeImage({ width: 2160, height: null, format: 'webp' })).toBe(
      '2,160 px wide · WebP'
    )
  })
})

describe('statusMessage', () => {
  test('loading wins over a stale image', () => {
    expect(
      statusMessage({ image: { width: 1, height: 1 }, isLoading: true })
    ).toBe('Rendering in a real browser…')
  })

  test('is empty while editing', () => {
    expect(statusMessage({})).toBe('')
  })
})
