import { describe, expect, test } from 'vitest'

import {
  MAX_URLS,
  parseUrls,
  validateUrls
} from '../../../../../../../src/components/pages/screenshot/tool/bulk-tool/url-list'

describe('parseUrls', () => {
  test.each([undefined, '', ' \n '])('returns no URLs for %j', text => {
    expect(parseUrls(text)).toEqual([])
  })

  test('splits on lines and commas, trims, and drops repeats', () => {
    expect(parseUrls(' a.com, b.com\n\nb.com,,c.com ')).toEqual([
      'a.com',
      'b.com',
      'c.com'
    ])
  })
})

describe('validateUrls', () => {
  const createUrls = length =>
    Array.from({ length }, (_, index) => `site${index}.com`)

  test('asks for a URL when the list is empty', () => {
    expect(validateUrls([])).toEqual({ error: 'Please enter at least one URL' })
  })

  test('allows the maximum and rejects one more', () => {
    expect(validateUrls(createUrls(MAX_URLS)).normalized).toHaveLength(MAX_URLS)
    expect(validateUrls(createUrls(MAX_URLS + 1))).toEqual({
      error: 'Maximum 25 URLs allowed. You entered 26.'
    })
  })

  test('adds a protocol and keeps the order', () => {
    const { error, normalized } = validateUrls(['b.com', 'https://a.com'])
    expect(error).toBeUndefined()
    expect(normalized.map(url => new URL(url).hostname)).toEqual([
      'b.com',
      'a.com'
    ])
    expect(normalized[1]).toBe('https://a.com')
  })

  test('names one invalid URL and counts several', () => {
    expect(validateUrls(['a.com', 'foo bar']).error).toMatch(
      /^".*foo bar" is not a valid URL$/
    )
    expect(validateUrls(['foo bar', 'b a r']).error).toBe(
      '2 invalid URLs found. Please check your list.'
    )
  })
})
