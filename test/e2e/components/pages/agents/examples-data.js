import { gunzipSync } from 'node:zlib'
import { expect, test } from 'vitest'

import { TOOLS } from '../../../../../src/components/pages/agents/examples-data'
import { mcpToolNames } from '../../../../utils/mcp-tool-names'

const PACKAGE_URL = 'https://registry.npmjs.org/@microlink/mcp/latest'
const REQUEST_TIMEOUT = 15_000
const TEST_TIMEOUT = REQUEST_TIMEOUT * 2 + 1_000

const request = async url => {
  const response = await fetch(url, {
    signal: AbortSignal.timeout(REQUEST_TIMEOUT)
  })
  expect(response.status, url).toBe(200)
  return response
}

test(
  'every example tool is a tool the published MCP server exposes',
  async () => {
    const { dist } = await (await request(PACKAGE_URL)).json()
    const tarball = await (await request(dist.tarball)).arrayBuffer()
    const published = mcpToolNames(gunzipSync(Buffer.from(tarball)).toString())
    const missing = TOOLS.map(({ tool }) => `microlink_${tool}`).filter(
      name => !published.includes(name)
    )
    expect(missing).toEqual([])
  },
  TEST_TIMEOUT
)
