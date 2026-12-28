import fs from 'node:fs'
import path from 'node:path'
import { expect, test } from 'vitest'

import { AGENT_CLIENTS, CURSOR_LOGO } from '../../../src/helpers/agent-clients'

test('every local client logo is a file in static', () => {
  const logos = [...new Set(AGENT_CLIENTS.flatMap(({ logo }) => logo ?? []))]
  expect(logos).toEqual(['/images/agents/grok.svg'])
  ;[...logos, CURSOR_LOGO].forEach(src => {
    expect(fs.existsSync(path.join(process.cwd(), 'static', src))).toBe(true)
  })
})
