import { getCountries } from 'libphonenumber-js/max'
import { afterEach, describe, expect, test, vi } from 'vitest'

import {
  MAX_COUNTRIES,
  PHONE_COUNTRIES,
  contactsQuery,
  countriesOf,
  csvName,
  emailsQuery,
  fetchContacts,
  phonesQuery,
  toContacts,
  toCsv
} from '../../../src/helpers/contacts'
import microlink from '../../../src/helpers/microlink'

vi.mock('../../../src/helpers/microlink', () => ({
  default: { request: vi.fn() }
}))

afterEach(() => vi.clearAllMocks())

test('offers every country the phone library knows', () => {
  expect(PHONE_COUNTRIES).toEqual(getCountries())
})

describe('countriesOf', () => {
  test.each([
    [undefined, []],
    ['', []],
    ['us, gb', ['US', 'GB']],
    ['US,US,XX,GB', ['US', 'GB']],
    ['US,GB,ES,FR,DE,IT', ['US', 'GB', 'ES', 'FR', 'DE']]
  ])('reads %s', (value, countries) => {
    expect(countriesOf(value)).toEqual(countries)
    expect(countries.length).toBeLessThanOrEqual(MAX_COUNTRIES)
  })
})

test('one request asks for emails and phones', async () => {
  microlink.request.mockResolvedValue({
    data: { emails: ['a@example.com', 'a@example.com'], phones: null }
  })
  expect(await fetchContacts('https://example.com', ['ES', 'US'])).toEqual({
    emails: ['a@example.com'],
    phones: [],
    countries: ['ES', 'US'],
    pageUrl: 'https://example.com'
  })
  expect(microlink.request.mock.calls).toEqual([
    ['https://example.com', contactsQuery(['ES', 'US'])]
  ])
  expect(contactsQuery(['ES', 'US'])).toEqual({
    data: {
      emails: { selector: 'body', type: 'email' },
      phones: {
        selector: 'body',
        type: ['phone', { country: ['ES', 'US'] }]
      }
    },
    meta: false
  })
  expect(contactsQuery().data.phones.type).toBe('phone')
})

test('a missing answer is an empty result', () => {
  expect(toContacts(undefined)).toEqual({ emails: [], phones: [] })
  expect(toContacts({ emails: 'a@example.com' }).emails).toEqual([
    'a@example.com'
  ])
})

test('the call for one kind asks for it as the shared request does', () => {
  const { emails, phones } = contactsQuery(['US']).data
  expect(emailsQuery()).toEqual({ data: { emails }, meta: false })
  expect(phonesQuery(['US'])).toEqual({ data: { phones }, meta: false })
  expect(phonesQuery().data.phones.type).toBe('phone')
})

test('the CSV has one contact per line', () => {
  expect(toCsv('email', ['a@example.com', 'b@example.com'])).toBe(
    'email\r\na@example.com\r\nb@example.com\r\n'
  )
})

test('the CSV is named after its page', () => {
  expect(csvName('phone numbers', 'https://www.example.com/contact')).toBe(
    'example.com-phone-numbers.csv'
  )
  expect(csvName('emails')).toBe('emails.csv')
})
