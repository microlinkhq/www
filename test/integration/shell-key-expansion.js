import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { expect, test } from 'vitest'

const SINGLE_QUOTED_VARIABLE = /-H \\?'[^'\n]*\$[A-Z][A-Z_]+/

const sources = execFileSync('git', ['ls-files', '-z', '--', 'src'], {
  encoding: 'utf8'
})
  .split('\0')
  .filter(file => /\.(js|md)$/.test(file))

test('no curl header single-quotes a variable the shell has to expand', () => {
  expect(
    sources.filter(file =>
      SINGLE_QUOTED_VARIABLE.test(readFileSync(file, 'utf8'))
    )
  ).toEqual([])
})
