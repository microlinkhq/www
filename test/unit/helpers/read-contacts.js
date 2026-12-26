import { describe, expect, test } from 'vitest'

import { readContacts } from '../../../src/helpers/read-contacts'
import { CONTACT_TEXTS } from '../../utils/fixtures/contact-texts'

const MAX_READ_MS = 1000
const BLANK_RUN = 30000

describe('readContacts', () => {
  test.each(CONTACT_TEXTS)(
    'reads $name',
    ({ text, countries, emails, phones }) => {
      expect(readContacts(text, countries)).toEqual({ emails, phones })
    }
  )

  test('finds nothing in an empty text', () => {
    expect(readContacts('')).toEqual({ emails: [], phones: [] })
  })

  test.each([
    ' ',
    '\t',
    '\n',
    '\u00a0',
    '%20',
    '%0A',
    '😀',
    '❤️',
    '1️⃣',
    '🇪🇸',
    '👍🏽',
    '👨‍👩‍👧',
    '🏴󠁧󠁢󠁥󠁮󠁧󠁿'
  ])('reads past a long run of %j without freezing', blank => {
    const text = `a@example.com${blank.repeat(BLANK_RUN)} b at example.com`
    const startedAt = performance.now()
    expect(readContacts(text).emails).toEqual([
      'a@example.com',
      'b@example.com'
    ])
    expect(performance.now() - startedAt).toBeLessThan(MAX_READ_MS)
  })

  test('keeps letters apart that a long blank separates', () => {
    expect(readContacts(`a${' '.repeat(60)}b at example.com`).emails).toEqual([
      'b@example.com'
    ])
  })

  test('leaves out a number too short to tell from a price', () => {
    expect(readContacts('Call 40 02\nRoom 617', ['NU']).phones).toEqual([])
  })
})
