import { expect, test } from 'vitest'
import { toCsv } from '../../../src/helpers/csv'

test('writes a header and one line per row', () => {
  expect(toCsv(['email'], [['a@example.com'], ['b@example.com']])).toBe(
    'email\r\na@example.com\r\nb@example.com\r\n'
  )
})

test('keeps commas, quotes and line breaks inside their cell', () => {
  expect(
    toCsv(['link', 'note'], [['https://a.com/?q=1,2', 'say "hi"\nnow']])
  ).toBe('link,note\r\n"https://a.com/?q=1,2","say ""hi""\nnow"\r\n')
})

test.each([',', '"', '\r', '\n'])('quotes a cell with %j', character => {
  const cell = character === '"' ? '""' : character
  expect(toCsv(['a'], [[`x${character}y`]])).toBe(`a\r\n"x${cell}y"\r\n`)
})

test('an unknown value is an empty cell', () => {
  expect(toCsv(['a', 'b'], [[undefined, 0]])).toBe('a,b\r\n,0\r\n')
})
