import { expect, test } from 'vitest'

import { matchesExcerpt } from '../../utils/match-excerpt'

test.each([
  ['a cut text', 'one two', 'one…'],
  ['a cut list', ['a', 'b', 'c'], ['a', '… 2 more']],
  ['an object with fields left out', { a: 1, b: 2 }, { a: 1 }],
  [
    'a date header, which changes on every request',
    { headers: { date: 'Sun' } },
    { headers: { date: 'Sat' } }
  ],
  [
    'headers with the date left out',
    { headers: { a: 1, date: 'Sun' } },
    { headers: { a: 1 } }
  ],
  ['a null value', { a: null }, { a: null }]
])('accepts %s', (_, actual, excerpt) => {
  expect(matchesExcerpt(actual, excerpt)).toBe(true)
})

test.each([
  ['a text that starts differently', 'two', 'one…'],
  ['a missing text', undefined, 'one…'],
  ['a shorter list', ['a', 'b'], ['a', '… 2 more']],
  ['a longer list', ['a', 'b', 'c', 'd'], ['a', '… 2 more']],
  ['a missing list', undefined, ['a']],
  ['a list with another item', ['b'], ['a']],
  ['a missing field', {}, { a: 1 }],
  ['a date outside the headers', { date: 'Sun' }, { date: 'Sat' }],
  ['a missing date header', { headers: {} }, { headers: { date: 'Sat' } }],
  ['missing headers', {}, { headers: { date: 'Sat' } }],
  ['another header', { headers: { a: 1 } }, { headers: { a: 2 } }],
  ['a missing object', null, { a: 1 }],
  ['a number written as text', '51.77', 51.77]
])('rejects %s', (_, actual, excerpt) => {
  expect(matchesExcerpt(actual, excerpt)).toBe(false)
})
