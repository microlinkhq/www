import { describe, expect, test } from 'vitest'

import { AGENT_CLIENTS } from '../../../src/helpers/agent-clients'
import { MCP_SERVER_URL } from '../../../src/helpers/agent-setup'
import {
  HUB_COPY,
  LISTING_ONE_LINER,
  MANIFEST_MCP_SERVER_URL,
  copyFor
} from '../../../src/helpers/integrations-manifest'

describe('integrations manifest', () => {
  test('names the same server the rest of the site shows', () => {
    expect(MANIFEST_MCP_SERVER_URL).toBe(MCP_SERVER_URL)
  })

  test('each client copy is written for its own page and never asks for an API key', () => {
    AGENT_CLIENTS.forEach(({ id }) => {
      const copy = copyFor(id)
      expect(
        copy.startsWith(
          `You are reading https://microlink.io/integrations/${id}.`
        ),
        id
      ).toBe(true)
      expect(copy, id).toContain('never ask for an API key')
      expect(copy, id).not.toMatch(/npx|MICROLINK_API_KEY/)
    })
  })

  test('the hub copy covers every client and a fallback for any other', () => {
    expect(
      HUB_COPY.startsWith('You are reading https://microlink.io/integrations.')
    ).toBe(true)
    AGENT_CLIENTS.forEach(({ label }) => {
      expect(HUB_COPY, label).toContain(`- ${label}: `)
    })
    expect(HUB_COPY).toContain('- Any other MCP client: ')
  })

  test('the listing one-liner completes "Let <client> use the web:"', () => {
    expect(LISTING_ONE_LINER).toMatch(/^[a-z].*\.$/)
  })
})
