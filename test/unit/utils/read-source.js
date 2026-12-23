import { expect, test } from 'vitest'
import { between, read } from '../../utils/read-source'

test('reads a file of the repo', () => {
  expect(JSON.parse(read('package.json')).name).toBeTruthy()
})

test('cuts from the start anchor up to the end anchor after it', () => {
  expect(between('end start middle end', 'start', 'end')).toBe('start middle ')
})

test.each([
  ['gone', 'end', 'gone'],
  ['start', 'gone', 'gone'],
  ['middle', 'start', 'start']
])('from "%s" to "%s" fails, naming "%s"', (start, end, missing) => {
  expect(() => between('start middle end', start, end)).toThrow(missing)
})
