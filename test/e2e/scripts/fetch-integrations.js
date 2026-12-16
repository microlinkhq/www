import { describe, expect, test } from 'vitest'

import {
  MANIFEST_URL,
  validateManifest
} from '../../../scripts/fetch-data/providers/fetch-integrations'
import { AGENT_CLIENTS } from '../../../src/helpers/agent-clients'
import { MCP_SERVER_URL } from '../../../src/helpers/agent-setup'

describe('published integrations manifest', () => {
  test('the microlink repo publishes a manifest this site reads, with a page for every client', async () => {
    const response = await fetch(MANIFEST_URL)
    expect(response.status).toBe(200)
    const manifest = validateManifest(await response.json())
    expect(manifest.mcpServerUrl).toBe(MCP_SERVER_URL)
    expect(manifest.clients.map(({ id, label }) => ({ id, label }))).toEqual(
      AGENT_CLIENTS.map(({ id, label }) => ({ id, label }))
    )
  })
})
