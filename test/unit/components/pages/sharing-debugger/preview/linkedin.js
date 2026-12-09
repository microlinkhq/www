import { describe, expect, test } from 'vitest'

import { isThumbnail } from '../../../../../../src/components/pages/sharing-debugger/preview/linkedin'
import { THUMBNAIL_MAX_WIDTH } from '../../../../../../src/helpers/linkedin-post-inspector'

const withWidth = width => ({ image: { url: 'https://a.com/og.png', width } })

describe('isThumbnail', () => {
  test('draws an image under the cutoff as a thumbnail', () => {
    expect(isThumbnail(withWidth(300))).toBe(true)
    expect(isThumbnail(withWidth(THUMBNAIL_MAX_WIDTH - 1))).toBe(true)
  })

  test.each([
    ['at the cutoff', THUMBNAIL_MAX_WIDTH],
    ['wide', 1200],
    ['of unknown width', null],
    ['of zero width', 0],
    ['missing', undefined]
  ])('draws a large card for an image %s', (_, width) => {
    expect(isThumbnail(withWidth(width))).toBe(false)
  })

  test('draws a large card without an image', () => {
    expect(isThumbnail({})).toBe(false)
    expect(isThumbnail(undefined)).toBe(false)
  })
})
