import fs from 'node:fs'
import path from 'node:path'
import { expect, test } from 'vitest'

import { agentCopy } from '../../../src/helpers/agent-copy'
import { clientById } from '../../../src/helpers/agent-clients'

const FIXTURE = path.join(__dirname, 'fixtures', 'agent-copy-claude.txt')

test('the Claude copy keeps the agreed layout, word for word', () => {
  const expected = fs.readFileSync(FIXTURE, 'utf8').trimEnd()
  expect(
    agentCopy({
      clients: [clientById('claude')],
      url: 'https://microlink.io/integrations/claude'
    })
  ).toBe(expected)
})
