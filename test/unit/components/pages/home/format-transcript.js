import { describe, expect, test } from 'vitest'

import { formatTranscript } from '../../../../../src/components/pages/home/format-transcript'

const CAPTIONS =
  "\\[♪♪♪\\] ♪ We're no strangers to love ♪ ♪ You know the rules and so do I ♪ ♪ (Ooh, give you up) ♪ ♪ Never gonna give you up ♪"

describe('formatTranscript', () => {
  test('puts each caption line on its own line and drops sound tags', () => {
    expect(formatTranscript(CAPTIONS)).toBe(
      [
        "We're no strangers to love",
        'You know the rules and so do I',
        '(Ooh, give you up)',
        'Never gonna give you up'
      ].join('\n')
    )
  })

  test('drops bracketed tags like [Music] too', () => {
    expect(formatTranscript('[Music] ♪ one ♪ ♪ two ♪ ♪ three ♪ ♪ four ♪')).toBe(
      'one\ntwo\nthree\nfour'
    )
  })

  test('four notes is a caption and three notes stays prose', () => {
    expect(formatTranscript('[Music] ♪ a ♪ b ♪ c ♪')).toBe('a ♪ b ♪ c')
    expect(formatTranscript('[Music] ♪ a ♪ b ♪')).toBe('[Music] ♪ a ♪ b ♪')
  })

  test.each([
    ['regular markdown', '# Title\n\nSome ♪ text ♪ ♪ here ♪ ♪ and ♪'],
    ['a page with a stray note', 'The band ♪ played ♪ all night'],
    ['an empty string', ''],
    ['a missing value', undefined]
  ])('leaves %s untouched', (_, text) => {
    expect(formatTranscript(text)).toBe(text)
  })
})
