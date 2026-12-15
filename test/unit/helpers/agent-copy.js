import { describe, expect, test } from 'vitest'

import { agentCopy } from '../../../src/helpers/agent-copy'
import { AGENT_CLIENTS, clientById } from '../../../src/helpers/agent-clients'
import {
  BEFORE_CONNECTING,
  CAPABILITIES,
  DATA_ACCESS,
  LISTING_INTRO
} from '../../../src/helpers/mcp-listing'

const URL_OF = id => `https://microlink.io/integrations/${id}`

describe('agent copy', () => {
  test.each(AGENT_CLIENTS)(
    '$label: says where the agent is and carries the directory listing',
    client => {
      const copy = agentCopy({ clients: [client], url: URL_OF(client.id) })
      expect(copy.startsWith(`You are reading ${URL_OF(client.id)}.\n`)).toBe(
        true
      )
      expect(copy).toContain(
        `Microlink lets agents use the web. ${LISTING_INTRO}`
      )
      CAPABILITIES.forEach(({ name, text }) =>
        expect(copy).toContain(`- ${name}: ${text}`)
      )
      DATA_ACCESS.forEach(sentence => expect(copy).toContain(sentence))
      expect(copy).toContain(BEFORE_CONNECTING)
      expect(copy).toContain(
        '- MCP endpoint: https://mcp.microlink.io (Streamable HTTP, OAuth)'
      )
    }
  )

  test.each(AGENT_CLIENTS)(
    '$label: the setup step is that client only, plain text, then verify',
    client => {
      const copy = agentCopy({ clients: [client], url: URL_OF(client.id) })
      const [setup] = copy.split('\n').filter(line => line.startsWith('1. '))
      client.agent.forEach(line =>
        expect(setup).toContain(line.replace(/\*\*/g, ''))
      )
      expect(copy).not.toContain('**')
      expect(copy).not.toContain('Any other MCP client')
      expect(copy).toMatch(/^2\. Check it: call `microlink_screenshot`/m)
      expect(copy).toContain('Do not carry on as if the tools were there.')
      expect(copy).toContain('never enter their credentials for them')
      expect(copy).not.toMatch(/npx|MICROLINK_API_KEY|your-api-key/)
    }
  )

  test('the hub copy lists every client and a fallback for any other', () => {
    const copy = agentCopy({
      clients: AGENT_CLIENTS,
      url: 'https://microlink.io/integrations'
    })
    AGENT_CLIENTS.forEach(client =>
      expect(copy).toContain(`   - ${client.label}: `)
    )
    expect(copy).toContain(
      '   - Any other MCP client: add https://mcp.microlink.io'
    )
    expect(copy).toContain(clientById('codex').agent[0].replace(/\*\*/g, ''))
  })
})
