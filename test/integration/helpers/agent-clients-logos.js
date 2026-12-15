import fs from 'node:fs'
import path from 'node:path'
import { expect, test } from 'vitest'

const options = fs.readFileSync(
  path.join(process.cwd(), 'src/helpers/agent-clients.js'),
  'utf8'
)

test('every local client logo is a file in static', () => {
  const logos = [...options.matchAll(/logo: '([^']+)'/g)].map(([, src]) => src)
  expect(logos).toEqual(['/images/agents/grok.svg'])
  logos.forEach(src => {
    expect(fs.existsSync(path.join(process.cwd(), 'static', src))).toBe(true)
  })
})
