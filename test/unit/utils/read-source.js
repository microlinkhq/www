import fs from 'node:fs'
import path from 'node:path'
import { expect, test, vi } from 'vitest'
import { between, read } from '../../utils/read-source'

test('reads a file from the root of the repo, as text', () => {
  const readFileSync = vi.spyOn(fs, 'readFileSync').mockReturnValue('source')
  expect(read('src/html.js')).toBe('source')
  expect(readFileSync).toHaveBeenCalledWith(
    path.join(process.cwd(), 'src/html.js'),
    'utf8'
  )
  readFileSync.mockRestore()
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
