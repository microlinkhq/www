import { describe, expect, test } from 'vitest'

import { readContacts } from '../../../src/helpers/read-contacts'
import { CONTACT_TEXTS } from '../../utils/fixtures/contact-texts'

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
})
