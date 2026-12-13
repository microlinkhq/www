import fs from 'node:fs'
import path from 'node:path'

import { expect, test } from 'vitest'

const source = fs.readFileSync(
  path.join(process.cwd(), 'src/components/pages/home/output.js'),
  'utf8'
)

test('a rejected url wraps, and a media tile is keyed by its url', () => {
  expect(source).toContain('key={mediaTileKey(label, url)}')
  const at = source.indexOf('{fieldText(value)}')
  const value = source.slice(source.lastIndexOf("as='span'", at), at)
  expect(value).toContain('minWidth: 0')
  expect(value).toContain("wordBreak: 'break-all'")
})
