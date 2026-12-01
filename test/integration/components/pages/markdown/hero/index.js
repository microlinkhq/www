import fs from 'node:fs'
import path from 'node:path'
import { expect, test } from 'vitest'

const source = fs.readFileSync(
  path.join(process.cwd(), 'src/components/pages/markdown/hero/index.js'),
  'utf8'
)

test('the URL in the footer cannot change the width of the demo', () => {
  const [, demoColumn] = source.match(
    /theme\(\{\s*(width: [^\n]*heroLayout\.mainWidth\][^}]*)\}\)/
  )
  expect(demoColumn).toMatch(/minWidth: '0'/)
})
