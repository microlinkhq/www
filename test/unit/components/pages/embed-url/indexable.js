import { describe, expect, test } from 'vitest'

import { isEmbedIndexable } from '../../../../../src/components/pages/embed-url/indexable'

describe('isEmbedIndexable', () => {
  test.each([
    'youtube',
    'youtube-shorts',
    'instagram',
    'twitter-or-x',
    'tiktok'
  ])('indexes the hand-written %s page', slug => {
    expect(isEmbedIndexable(slug)).toBe(true)
  })

  test('keeps a provider outside the rollout out of the index', () => {
    expect(isEmbedIndexable('23hq')).toBe(false)
  })
})
