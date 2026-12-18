import { describe, expect, test } from 'vitest'

import {
  DEFAULT_VALUES,
  itemNoun,
  textParams,
  textQuery
} from '../../../../../../src/components/pages/text/hero/text-options'

const URL = 'https://example.com/a?b=1'
const ENCODED = `url=${encodeURIComponent(URL)}`
const PARAGRAPHS = { ...DEFAULT_VALUES, paragraphs: true }
const HEADINGS = { ...DEFAULT_VALUES, headings: true }
const BOTH = { ...DEFAULT_VALUES, paragraphs: true, headings: true }

describe('textQuery', () => {
  test('defaults to the whole readable text, without metadata', () => {
    expect(textQuery(URL, DEFAULT_VALUES)).toBe(`${ENCODED}&text&meta=false`)
    expect(textQuery(URL)).toBe(textQuery(URL, DEFAULT_VALUES))
  })

  test('the paragraph list selects every paragraph', () => {
    expect(textQuery(URL, PARAGRAPHS)).toBe(
      `${ENCODED}&text.selectorAll=p&meta=false`
    )
  })

  test('headings only selects every h1, h2 and h3', () => {
    expect(textQuery(URL, HEADINGS)).toBe(
      `${ENCODED}&text.selectorAll=${encodeURIComponent('h1,h2,h3')}&meta=false`
    )
  })

  test('the paragraph list wins over headings, which it disables', () => {
    expect(textQuery(URL, BOTH)).toBe(textQuery(URL, PARAGRAPHS))
  })
})

describe('textParams', () => {
  test('feeds the snippets the same options as the request', () => {
    expect(textParams()).toEqual({ text: true, meta: false })
    expect(textParams(HEADINGS)).toEqual({
      text: { selectorAll: 'h1,h2,h3' },
      meta: false
    })
    expect(textParams(BOTH)).toEqual({
      text: { selectorAll: 'p' },
      meta: false
    })
  })
})

describe('itemNoun', () => {
  test('names what each item of the response is', () => {
    expect(itemNoun()).toBe('paragraph')
    expect(itemNoun(PARAGRAPHS)).toBe('paragraph')
    expect(itemNoun(HEADINGS)).toBe('heading')
    expect(itemNoun(BOTH)).toBe('paragraph')
  })
})
