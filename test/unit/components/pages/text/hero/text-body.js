import { describe, expect, test } from 'vitest'

import {
  joinParagraphs,
  splitParagraphs,
  statsLabel,
  textParagraphs,
  textStats
} from '../../../../../../src/components/pages/text/hero/text-body'
import SAVED_TEXT from '../../../../../../src/components/pages/text/hero/saved-text.json'

describe('textParagraphs', () => {
  test('splits a string on line breaks and drops blank lines', () => {
    expect(textParagraphs('One.\n\n \n  indented code\n')).toEqual([
      'One.',
      '  indented code'
    ])
  })

  test('keeps one paragraph per list item, on one line each', () => {
    expect(textParagraphs(['One\nline', '', '  ', 'Two'])).toEqual([
      'One line',
      'Two'
    ])
  })

  test('skips list items that are not text', () => {
    expect(textParagraphs(['One', null, 7, { a: 1 }, 'Two'])).toEqual([
      'One',
      'Two'
    ])
  })

  test('reads a selector that matched nothing as no text', () => {
    expect(textParagraphs(null)).toEqual([])
    expect(textParagraphs(undefined)).toEqual([])
    expect(textParagraphs([])).toEqual([])
  })

  test('survives a round trip through the streamed string', () => {
    const paragraphs = textParagraphs(['A\nB', 'C'])
    expect(splitParagraphs(joinParagraphs(paragraphs))).toEqual(paragraphs)
    expect(splitParagraphs('')).toEqual([])
  })
})

describe('statsLabel', () => {
  test('counts words, approximate tokens and items', () => {
    const stats = textStats(['Hello world.', 'Bye.'], 'paragraph')
    expect(stats).toEqual({
      noun: 'paragraph',
      items: 2,
      words: 3,
      tokens: 6
    })
    expect(statsLabel(stats)).toBe('3 words · ~6 tokens · 2 paragraphs')
  })

  test('uses the singular for one and compacts large counts', () => {
    expect(statsLabel({ noun: 'heading', items: 1, words: 1, tokens: 1 })).toBe(
      '1 word · ~1 token · 1 heading'
    )
    expect(
      statsLabel({ noun: 'paragraph', items: 78, words: 5400, tokens: 12345 })
    ).toBe('5.4k words · ~12.3k tokens · 78 paragraphs')
  })
})

describe('saved response', () => {
  test('ships the readable text of the hero URL without the request', () => {
    expect(SAVED_TEXT.url).toBe('https://stripe.dev/blog/payment-api-design')
    expect(textParagraphs(SAVED_TEXT.text).length).toBeGreaterThan(10)
    expect(JSON.stringify(SAVED_TEXT).length).toBeLessThan(50 * 1024)
  })
})
