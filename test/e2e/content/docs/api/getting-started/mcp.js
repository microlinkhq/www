import { readFileSync } from 'node:fs'
import path from 'node:path'
import { expect, test } from 'vitest'

import {
  PUBLISHED_TOOLS_TIMEOUT,
  fetchPublishedTools,
  uniqueMatches
} from '../../../../../utils/mcp-tool-names'

const PAGE_PATH = path.resolve('src/content/docs/api/getting-started/mcp.md')
const UPDATE_SECTION = /^## Update from version 2$[\s\S]*?(?=^## )/m
const LAST_VERSION_2 = '2.23.4'
const REPLACEMENT_ITEM = /^- `(microlink_\w+)`: /gm
const CONNECTOR_URL_LINE = /^(https:\/\/mcp\.microlink\.io)$/m
const RESOURCE_METADATA = /resource_metadata="([^"]+)"/
const CONNECTOR_TIMEOUT = 15_000
const MCP_INITIALIZE = {
  jsonrpc: '2.0',
  id: 1,
  method: 'initialize',
  params: {
    protocolVersion: '2025-06-18',
    capabilities: {},
    clientInfo: { name: 'microlink-www-docs-test', version: '1.0.0' }
  }
}

test(
  'the MCP docs list every tool in the published package and no others',
  async () => {
    const page = readFileSync(PAGE_PATH, 'utf8')
    const publishedTools = await fetchPublishedTools()

    expect(uniqueMatches(page, /\*\*(microlink_\w+)\*\*/g)).toEqual(
      publishedTools
    )
    expect(
      uniqueMatches(page.replace(UPDATE_SECTION, ''), /\b(microlink_\w+)/g)
    ).toEqual(publishedTools)
  },
  PUBLISHED_TOOLS_TIMEOUT
)

test(
  'the update section lists every tool of version 2 that is gone and no others',
  async () => {
    const [section] = readFileSync(PAGE_PATH, 'utf8').match(UPDATE_SECTION)
    const [publishedTools, version2Tools] = await Promise.all([
      fetchPublishedTools(),
      fetchPublishedTools(LAST_VERSION_2)
    ])
    const removedTools = version2Tools.filter(
      name => !publishedTools.includes(name)
    )

    expect(uniqueMatches(section, REPLACEMENT_ITEM)).toEqual(removedTools)
    expect(section).toContain(`removes the ${removedTools.length} tools`)
  },
  PUBLISHED_TOOLS_TIMEOUT
)

test(
  'the documented connector URL is the OAuth-protected MCP resource',
  async () => {
    const page = readFileSync(PAGE_PATH, 'utf8')
    const [, connectorUrl] = page.match(CONNECTOR_URL_LINE)

    const response = await fetch(connectorUrl, {
      method: 'POST',
      headers: {
        accept: 'application/json, text/event-stream',
        'content-type': 'application/json'
      },
      body: JSON.stringify(MCP_INITIALIZE),
      signal: AbortSignal.timeout(CONNECTOR_TIMEOUT)
    })
    expect(response.status, connectorUrl).toBe(401)

    const challenge = response.headers.get('www-authenticate') ?? ''
    const [, metadataUrl] = challenge.match(RESOURCE_METADATA) ?? []
    expect(metadataUrl, challenge).toBeDefined()

    const metadata = await fetch(metadataUrl, {
      signal: AbortSignal.timeout(CONNECTOR_TIMEOUT)
    })
    expect((await metadata.json()).resource).toBe(connectorUrl)
  },
  CONNECTOR_TIMEOUT * 2 + 1_000
)
