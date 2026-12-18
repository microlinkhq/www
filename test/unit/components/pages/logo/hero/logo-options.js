import { describe, expect, test } from 'vitest'

import {
  DEFAULT_VALUES,
  logoParams,
  logoQuery
} from '../../../../../../src/components/pages/logo/hero/logo-options'

const URL = 'https://example.com/a?b=1'
const ENCODED = `url=${encodeURIComponent(URL)}`

describe('logoQuery', () => {
  test('defaults to the logo with its palette', () => {
    expect(logoQuery(URL, DEFAULT_VALUES)).toBe(
      `${ENCODED}&palette&filter=logo`
    )
    expect(logoQuery(URL)).toBe(logoQuery(URL, DEFAULT_VALUES))
  })

  test('palette off drops the palette flag', () => {
    expect(logoQuery(URL, { ...DEFAULT_VALUES, palette: false })).toBe(
      `${ENCODED}&filter=logo`
    )
  })

  test('the dark theme adds colorScheme', () => {
    expect(logoQuery(URL, { ...DEFAULT_VALUES, dark: true })).toBe(
      `${ENCODED}&palette&colorScheme=dark&filter=logo`
    )
  })
})

describe('logoParams', () => {
  test('feeds the snippets the same options as the request', () => {
    expect(logoParams()).toEqual({ palette: true, filter: 'logo' })
    expect(logoParams({ palette: false, dark: true })).toEqual({
      colorScheme: 'dark',
      filter: 'logo'
    })
  })
})
