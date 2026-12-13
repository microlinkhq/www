import { readFileSync } from 'node:fs'
import path from 'node:path'
import { gunzipSync } from 'node:zlib'
import { expect, test } from 'vitest'

import {
  mcpToolNames,
  uniqueMatches
} from '../../../../../utils/mcp-tool-names'

const PACKAGE_URL = 'https://registry.npmjs.org/@microlink/mcp/latest'
const PAGE_PATH = path.resolve('src/content/docs/api/getting-started/mcp.md')
const REQUEST_TIMEOUT = 15_000
const TEST_TIMEOUT = REQUEST_TIMEOUT * 2 + 1_000

const request = async url => {
  const response = await fetch(url, {
    signal: AbortSignal.timeout(REQUEST_TIMEOUT)
  })
  expect(response.status, url).toBe(200)
  return response
}

const fetchPublishedTools = async () => {
  const { dist } = await (await request(PACKAGE_URL)).json()
  const tarball = await (await request(dist.tarball)).arrayBuffer()
  return mcpToolNames(gunzipSync(Buffer.from(tarball)).toString())
}

test(
  'the MCP docs list every tool in the published package and no others',
  async () => {
    const page = readFileSync(PAGE_PATH, 'utf8')
    const publishedTools = await fetchPublishedTools()

    expect(uniqueMatches(page, /\*\*(microlink_\w+)\*\*/g)).toEqual(
      publishedTools
    )
    expect(uniqueMatches(page, /\b(microlink_\w+)/g)).toEqual(publishedTools)
  },
  TEST_TIMEOUT
)
