import fs from 'node:fs'
import path from 'node:path'
import { expect, test } from 'vitest'

const options = fs.readFileSync(
  path.join(process.cwd(), 'src/components/pages/home/hero/connect-options.js'),
  'utf8'
)

test('every local connect logo is a file in static', () => {
  const logos = [...options.matchAll(/logo: '([^']+)'/g)].map(([, src]) => src)
  expect(logos).toEqual(['/images/agents/grok.svg', '/images/agents/muse.png'])
  logos.forEach(src => {
    expect(fs.existsSync(path.join(process.cwd(), 'static', src))).toBe(true)
  })
})
