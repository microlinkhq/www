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

const LOCAL_ONLY_TOOLS = [
  'microlink_login',
  'microlink_list_plans',
  'microlink_create_checkout_session',
  'microlink_get_checkout_session'
]

const hostedToolCount = () => {
  const page = read('src/content/docs/api/getting-started/mcp.md')
  const tools = new Set(
    [...page.matchAll(/\*\*(microlink_\w+)\*\*/g)].map(([, name]) => name)
  )
  expect([...tools]).toEqual(expect.arrayContaining(LOCAL_ONLY_TOOLS))
  return tools.size - LOCAL_ONLY_TOOLS.length
}

test('every tool count matches the tools of the hosted server', () => {
  const count = hostedToolCount()
  const word = CARDINALS[count]

  expect(word, `spell ${count}`).toBeTruthy()
  const browserbase = read('src/components/pages/browserbase/shared.js')
  expect(browserbase).toContain(`agent ${count} tools`)
  expect(browserbase).toContain(`'${count} tools'`)
  expect(
    browserbase.match(new RegExp(`exposes ${count} tools\\s`, 'g'))
  ).toHaveLength(2)
  expect(read('src/components/pages/integrations/faq.js')).toContain(
    `All ${word} tools`
  )
  expect(read('src/pages/integrations/index.js')).toContain(`${word} tools.`)
  expect(
    read('src/components/pages/integrations/connect-card.js').toLowerCase()
  ).toContain(`${word} tools`)
})
