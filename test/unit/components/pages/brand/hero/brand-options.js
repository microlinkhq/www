import { describe, expect, test } from 'vitest'

import {
  DEFAULT_VALUES,
  brandParams,
  brandQuery,
  selectedGroups
} from '../../../../../../src/components/pages/brand/hero/brand-options'

const URL = 'https://example.com/a?b=1'
const ENCODED = `url=${encodeURIComponent(URL)}`

describe('brandQuery', () => {
  test('defaults to every group as a bare brand flag, without metadata', () => {
    expect(brandQuery(URL, DEFAULT_VALUES)).toBe(`${ENCODED}&meta=false&brand`)
    expect(brandQuery(URL)).toBe(brandQuery(URL, DEFAULT_VALUES))
  })

  test('a group turned off names every group', () => {
    expect(brandQuery(URL, { ...DEFAULT_VALUES, logo: false })).toBe(
      `${ENCODED}&meta=false&brand.logo=false&brand.colors=true&brand.typography=true&brand.components=true&brand.layout=true`
    )
  })

  test('the dark theme adds colorScheme', () => {
    expect(brandQuery(URL, { ...DEFAULT_VALUES, dark: true })).toBe(
      `${ENCODED}&meta=false&brand&colorScheme=dark`
    )
  })
})

describe('brandParams', () => {
  test('feeds the snippets the same options as the request', () => {
    expect(brandParams({ ...DEFAULT_VALUES, dark: true })).toEqual({
      meta: false,
      brand: true,
      colorScheme: 'dark'
    })
  })
})

describe('selectedGroups', () => {
  test('lists the groups that are on, in render order', () => {
    expect(selectedGroups(DEFAULT_VALUES)).toEqual([
      'logo',
      'colors',
      'typography',
      'components',
      'layout'
    ])
    expect(
      selectedGroups({ ...DEFAULT_VALUES, logo: false, dark: true })
    ).toEqual(['colors', 'typography', 'components', 'layout'])
  })
})
