import { getCountries, getCountryCallingCode } from 'libphonenumber-js/max'
import { beforeAll, describe, expect, test } from 'vitest'

import {
  listCountries,
  searchCountries
} from '../../../../../src/components/elements/CountryPicker/countries'
import { PHONE_COUNTRIES } from '../../../../../src/helpers/email-extractor'

let countries
beforeAll(() => {
  countries = listCountries()
})

const search = query => searchCountries(countries, query)
const codesFor = query => search(query).map(({ code }) => code)

test('lists every country and calling code the phone library knows', () => {
  const listed = countries.map(({ code, callingCode }) => [code, callingCode])
  expect(Object.fromEntries(listed)).toEqual(
    Object.fromEntries(
      getCountries().map(code => [code, getCountryCallingCode(code)])
    )
  )
  expect(listed).toHaveLength(getCountries().length)
})

test('lists the countries a link can choose', () => {
  expect(countries.map(({ code }) => code).sort()).toEqual(
    [...PHONE_COUNTRIES].sort()
  )
})

test('sorts the countries by name', () => {
  const names = countries.map(({ name }) => name)
  expect(names.slice(0, 3)).toEqual(['Afghanistan', 'Åland Islands', 'Albania'])
  expect(names.at(-1)).toBe('Zimbabwe')
})

describe('search', () => {
  test.each([
    ['aland', ['AX', 'NZ']],
    ['Åland', ['AX', 'NZ']],
    ['  ALAND  ', ['AX', 'NZ']],
    ['cote divoire', ['CI']],
    ["côte d'ivoire", ['CI']],
    ['trinidad and', ['TT']],
    ['st lucia', ['LC']],
    ['guinea bissau', ['GW']],
    ['34', ['ES']],
    ['+34', ['ES']],
    ['+ 34', ['ES']],
    ['0034', ['ES']],
    ['39', ['IT', 'VA']],
    ['38', ['BA', 'HR', 'XK', 'ME', 'MK', 'RS', 'SI', 'UA']],
    ['turke', ['TR']],
    ['ivory coast', ['CI']],
    ['Czech Republic', ['CZ']],
    ['holland', ['NL']],
    ['swaziland', ['SZ']],
    ['east timor', ['TL']]
  ])('%s finds %j', (query, codes) => {
    expect(codesFor(query)).toEqual(codes)
  })

  test.each([
    ['es', 'ES'],
    ['uk', 'GB'],
    ['U.K.', 'GB'],
    ['uae', 'AE'],
    ['usa', 'US'],
    ['united', 'AE'],
    ['7', 'KZ'],
    ['states', 'US']
  ])('%s puts %s first', (query, code) => {
    expect(codesFor(query)[0]).toBe(code)
  })

  test('a name that starts with the text comes before one that contains it', () => {
    const names = search('ni').map(({ name }) => name)
    expect(names.indexOf('Nigeria')).toBeLessThan(names.indexOf('Albania'))
  })

  test('a word that starts with the text comes before one that contains it', () => {
    const names = search('is').map(({ name }) => name)
    expect(names.indexOf('Cayman Islands')).toBeLessThan(
      names.indexOf('Afghanistan')
    )
  })

  test.each([[''], ['  '], ['+'], ['00']])(
    '“%s” leaves the whole list',
    query => {
      expect(search(query)).toEqual(countries)
    }
  )

  test.each([['atlantis'], ['999'], ['+34x9'], ['!']])(
    '%s finds nothing',
    query => {
      expect(search(query)).toEqual([])
    }
  )
})
