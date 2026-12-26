import { expect, test } from 'vitest'

import { matchesExcerpt } from '../../utils/match-excerpt'

test.each([
  ['a cut text', 'one two', 'one…'],
  ['a cut list', ['a', 'b', 'c'], ['a', '… 2 more']],
  ['an object with fields left out', { a: 1, b: 2 }, { a: 1 }],
  ['a header that changes on every request', { date: 'Sun' }, { date: 'Sat' }],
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
  ['a missing header', {}, { date: 'Sat' }],
  ['missing headers', undefined, { date: 'Sat' }],
  ['a missing object', null, { a: 1 }],
  ['a number written as text', '51.77', 51.77]
])('rejects %s', (_, actual, excerpt) => {
  expect(matchesExcerpt(actual, excerpt)).toBe(false)
})
