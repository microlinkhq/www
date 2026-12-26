import { getCountries } from 'libphonenumber-js/max'
import { afterEach, describe, expect, test, vi } from 'vitest'

import {
  MAX_COUNTRIES,
  PHONE_COUNTRIES,
  contactsQuery,
  countriesOf,
  countryOptions,
  csvName,
  fetchContacts,
  toContacts,
  toCsv
} from '../../../src/helpers/email-extractor'
import microlink from '../../../src/helpers/microlink'

vi.mock('../../../src/helpers/microlink', () => ({
  default: { request: vi.fn() }
}))

afterEach(() => vi.clearAllMocks())

test('offers every country the phone library knows', () => {
  expect(PHONE_COUNTRIES).toEqual(getCountries())
})

test('names and sorts the countries', () => {
  const options = countryOptions()
  const names = options.map(({ name }) => name)
  expect(options).toContainEqual({ code: 'ES', name: 'Spain' })
  expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b, 'en')))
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

test('the CSV has one contact per line', () => {
  expect(toCsv({ emails: ['a@example.com'], phones: ['+16172531000'] })).toBe(
    'type,value\r\nemail,a@example.com\r\nphone,+16172531000\r\n'
  )
})

test('the CSV is named after its page', () => {
  expect(csvName('https://www.example.com/contact')).toBe(
    'example.com-contacts.csv'
  )
  expect(csvName()).toBe('contacts.csv')
})
