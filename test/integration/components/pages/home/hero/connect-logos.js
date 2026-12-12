import fs from 'node:fs'
import path from 'node:path'
import { expect, test } from 'vitest'

import { CONNECT_GROUPS } from '../../../../../../src/components/pages/home/hero/connect-options'

const clients = CONNECT_GROUPS.flatMap(group => group.clients)

test('every local connect logo is a file in static', () => {
  const local = clients.filter(client => client.logo)
  expect(local.map(client => client.id)).toEqual(['grok-bot', 'muse'])
  local.forEach(client => {
    expect(client.logo.startsWith('/images/agents/')).toBe(true)
    expect(fs.existsSync(path.join(process.cwd(), 'static', client.logo))).toBe(
      true
    )
  })
})
