import { describe, expect, test } from 'vitest'

import {
  PLACE_THUMBNAIL_PX,
  placeThumbnail
} from '../../../../../src/components/pages/home/place-thumbnail'

const SIZE = PLACE_THUMBNAIL_PX * 2

describe('place thumbnail', () => {
  test('asks Google for a retina-sized image instead of the full photo', () => {
    expect(
      placeThumbnail({
        thumbnail: { url: 'https://lh3.googleusercontent.com/grass-cs/abc' }
      })
    ).toBe(
      `https://lh3.googleusercontent.com/grass-cs/abc=w${SIZE}-h${SIZE}-k-no`
    )
  })

  test('keeps a Google image that already carries a size', () => {
    const url = 'https://lh3.googleusercontent.com/p/abc=w400-h300'
    expect(placeThumbnail({ thumbnail: { url } })).toBe(url)
  })

  test('leaves other hosts untouched, including lookalike domains', () => {
    const other = 'https://cdn.example.com/a.jpg'
    const lookalike = 'https://evilgoogleusercontent.com/a'
    expect(placeThumbnail({ thumbnail: { url: other } })).toBe(other)
    expect(placeThumbnail({ thumbnail: { url: lookalike } })).toBe(lookalike)
  })

  test('returns nothing when the place has no image', () => {
    expect(placeThumbnail({})).toBeNull()
    expect(placeThumbnail(undefined)).toBeNull()
    expect(placeThumbnail({ thumbnail: { url: 'not a url' } })).toBe(
      'not a url'
    )
  })
})
