import { describe, expect, test } from 'vitest'

import { readContacts } from '../../../src/helpers/read-contacts'
import { CONTACT_TEXTS } from '../../utils/fixtures/contact-texts'

const MAX_READ_MS = 1000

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

  test.each([' ', '\t', '\n', '\u00a0'])(
    'reads past a long run of %j without freezing',
    blank => {
      const text = `a@example.com${blank.repeat(100000)}b at example.com`
      const startedAt = performance.now()
      expect(readContacts(text).emails).toEqual([
        'a@example.com',
        'b@example.com'
      ])
      expect(performance.now() - startedAt).toBeLessThan(MAX_READ_MS)
    }
  )

  test('keeps letters apart that are more than one space apart', () => {
    expect(readContacts('a   b@example.com').emails).toEqual(['b@example.com'])
  })
})
