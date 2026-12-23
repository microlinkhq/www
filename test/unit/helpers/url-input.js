import { describe, expect, test } from 'vitest'

import { normalizeUrl } from '../../../src/helpers/url-input'

describe('normalizeUrl', () => {
  test.each([
    ['stripe.com', 'https://stripe.com'],
    ['  stripe.com/pricing  ', 'https://stripe.com/pricing'],
    ['http://stripe.com', 'http://stripe.com']
  ])('%j becomes %j', (value, url) => {
    expect(normalizeUrl(value)).toBe(url)
  })

  test.each(['', '   ', undefined])('%j is no url', value => {
    expect(normalizeUrl(value)).toBe('')
  })
})
