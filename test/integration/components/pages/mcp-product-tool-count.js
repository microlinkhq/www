import { readFileSync } from 'node:fs'
import path from 'node:path'

import { expect, test } from 'vitest'

const read = file => readFileSync(path.join(process.cwd(), file), 'utf8')

const CARDINALS = {
  20: 'twenty',
  21: 'twenty-one',
  22: 'twenty-two',
  23: 'twenty-three',
  24: 'twenty-four',
  25: 'twenty-five',
  26: 'twenty-six',
  27: 'twenty-seven',
  28: 'twenty-eight',
  29: 'twenty-nine',
  30: 'thirty'
}

const productToolCount = () => {
  const page = read('src/content/docs/api/getting-started/mcp.md')
  const groups = page.slice(
    page.indexOf('## Tools'),
    page.indexOf('### Sign in')
  )
  return new Set(
    [...groups.matchAll(/\*\*(microlink_\w+)\*\*/g)].map(([, name]) => name)
  ).size
}

test('every product-tool count matches the first three docs groups', () => {
  const count = productToolCount()
  const word = CARDINALS[count]

  expect(word, `spell ${count}`).toBeTruthy()
  const titled = `${word.charAt(0).toUpperCase()}${word.slice(1)}`
  const browserbase = read('src/components/pages/browserbase/shared.js')
  expect(browserbase).toContain(`${count} web tools`)
  expect(browserbase).toContain(`'${count} product tools'`)
  expect(
    browserbase.match(new RegExp(`exposes ${count} tools`, 'g'))
  ).toHaveLength(2)
  expect(read('src/components/pages/integrations/faq.js')).toContain(
    `All ${word} product tools`
  )
  expect(read('src/components/pages/integrations/features.js')).toContain(
    `${titled} product tools.`
  )
  expect(read('src/pages/integrations/index.js')).toContain(
    `${word} product tools.`
  )
})
