import { describe, expect, test } from 'vitest'

import {
  MANIFEST_URL,
  validateManifest
} from '../../../scripts/fetch-data/providers/fetch-integrations'
import { AGENT_CLIENTS } from '../../../src/helpers/agent-clients'
import { MCP_SERVER_URL, SITE_ORIGIN } from '../../../src/helpers/agent-setup'
import { pageExists } from '../../utils/page-exists'

describe('published integrations manifest', () => {
  test('the microlink repo publishes a manifest this site reads, with a page for every client and use case', async () => {
    const response = await fetch(MANIFEST_URL)
    expect(response.status).toBe(200)
    const manifest = validateManifest(await response.json())
    expect(manifest.mcpServerUrl).toBe(MCP_SERVER_URL)
    expect(manifest.clients.map(({ id, label }) => ({ id, label }))).toEqual(
      AGENT_CLIENTS.map(({ id, label }) => ({ id, label }))
    )
    expect(manifest.listing.oneLiner).toMatch(/^[a-z].*\.$/)
    expect(
      manifest.hub.copy.startsWith(
        `You are reading ${SITE_ORIGIN}/integrations.`
      )
    ).toBe(true)
    manifest.clients.forEach(({ id, path, copy }) => {
      expect(
        copy.startsWith(`You are reading ${SITE_ORIGIN}${path}.`),
        id
      ).toBe(true)
      expect(copy, id).toContain('never ask for an API key')
      expect(copy, id).not.toMatch(/npx|MICROLINK_API_KEY/)
    })
    expect(manifest.useCases.filter(({ href }) => !pageExists(href))).toEqual(
      []
    )
  })
})
