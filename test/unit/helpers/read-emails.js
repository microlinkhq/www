import { describe, expect, test } from 'vitest'

import { readEmails } from '../../../src/helpers/read-emails'

const MAX_READ_MS = 1000
const FILLER_RUN = 30000

describe('readEmails', () => {
  test.each([
    ' ',
    '\t',
    '\n',
    '\u00a0',
    '%20',
    '%0A',
    'a-',
    'a.',
    '%41-',
    'a%',
    '%ab',
    '%AB',
    '%82%41',
    '%82%4A',
    'a+',
    '😀',
    '❤️',
    '1️⃣',
    '🇪🇸',
    '👍🏽',
    '👨‍👩‍👧',
    '🏴󠁧󠁢󠁥󠁮󠁧󠁿'
  ])('reads past a long run of %j without freezing', filler => {
    const text = `a@example.com ${filler.repeat(FILLER_RUN)} b at example.com`
    const startedAt = performance.now()
    expect(readEmails(text)).toEqual(['a@example.com', 'b@example.com'])
    expect(performance.now() - startedAt).toBeLessThan(MAX_READ_MS)
  })

  test('keeps letters apart that a long blank separates', () => {
    expect(readEmails(`a${' '.repeat(60)}b at example.com`)).toEqual([
      'b@example.com'
    ])
  })

  test('finds the addresses of a long encoded text', () => {
    const text = encodeURIComponent(
      `${'Hello from the team. '.repeat(100)}jane@example.com`
    )
    expect(readEmails(text)).toEqual(['jane@example.com'])
  })

  test.each([
    ['%aB', 1],
    ['%aB', 4],
    ['%aB', 5],
    ['%aB', 40],
    ['%82%4A', 20]
  ])('reads many runs of %s by %i without freezing', (bytes, times) => {
    const text = `${bytes.repeat(times)} `.repeat(3000)
    const startedAt = performance.now()
    expect(readEmails(`${text}a@example.com`)).toEqual(['a@example.com'])
    expect(performance.now() - startedAt).toBeLessThan(MAX_READ_MS)
  })

  test('reads letters no address can have as blanks, encoded or not', () => {
    const letters = 'éèê'
    expect(readEmails(`${letters}jane@example.com`)).toEqual([
      'jane@example.com'
    ])
    expect(
      readEmails(`%FF${encodeURIComponent(letters)}jane@example.com`)
    ).toEqual(['jane@example.com'])
  })

  test('finds an address joined to a long word', () => {
    expect(readEmails(`jane@example.com+${'a-'.repeat(1000)}`)).toEqual([
      'jane@example.com'
    ])
  })

  test('finds an encoded address joined to bytes that cannot be decoded', () => {
    const encoded = [...'jane@example.com']
      .map(letter => `%${letter.charCodeAt(0).toString(16)}`)
      .join('')
    const undecodable = '%E9'.repeat(5)
    expect(readEmails(`${undecodable}${encoded}${undecodable}`)).toEqual([
      'jane@example.com'
    ])
  })

  test('decodes a text once', () => {
    expect(readEmails('jane%40example.com')).toEqual(['jane@example.com'])
    expect(readEmails('jane%2540example.com')).toEqual([])
  })

  test('finds an address next to bytes that cannot be decoded', () => {
    expect(readEmails('jos%E9%40example.com')).toEqual(['jos%e9@example.com'])
    expect(readEmails('%E9 jane@example.com %82%A0')).toEqual([
      'jane@example.com'
    ])
  })
})
