import { describe, expect, test } from 'vitest'

import { defaultToggleValues } from '../../../../../../src/helpers/option-toggles'
import {
  METADATA_TOGGLES,
  metadataParams,
  metadataQuery
} from '../../../../../../src/components/pages/metadata/hero/metadata-options'

const DEFAULTS = defaultToggleValues(METADATA_TOGGLES)
const URL = 'https://example.com/a?b=1'
const ALL_OFF = Object.fromEntries(
  METADATA_TOGGLES.map(({ name }) => [name, false])
)

describe('metadataQuery', () => {
  test('defaults to the palette and media the preview needs', () => {
    expect(metadataQuery(URL, DEFAULTS)).toBe(
      `url=${encodeURIComponent(URL)}&palette&video&audio`
    )
    expect(metadataQuery(URL)).toBe(metadataQuery(URL, DEFAULTS))
  })

  test('every flag on adds iframe', () => {
    expect(metadataQuery(URL, { ...DEFAULTS, iframe: true })).toBe(
      `url=${encodeURIComponent(URL)}&palette&video&audio&iframe`
    )
  })

  test('every flag off is the URL alone, with no dangling separator', () => {
    expect(metadataParams(ALL_OFF)).toEqual({})
    expect(metadataQuery(URL, ALL_OFF)).toBe(`url=${encodeURIComponent(URL)}`)
  })
})
