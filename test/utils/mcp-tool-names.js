import { gunzipSync } from 'node:zlib'
import { expect } from 'vitest'

const TOOL_DEFINITION = /name: '(microlink_\w+)'/g
const README_ACTION_ROW = /^\| `(microlink_\w+)` `\w+` \|/gm

export const uniqueMatches = (content, ...patterns) => {
  const names = patterns.flatMap(pattern =>
    Array.from(content.matchAll(pattern), ([, name]) => name)
  )
  return [...new Set(names)].sort()
}

export const mcpToolNames = source =>
  uniqueMatches(source, TOOL_DEFINITION, README_ACTION_ROW)

const PACKAGE_URL = 'https://registry.npmjs.org/@microlink/mcp'
const REQUEST_TIMEOUT = 15_000

export const PUBLISHED_TOOLS_TIMEOUT = REQUEST_TIMEOUT * 2 + 1_000

const request = async url => {
  const response = await fetch(url, {
    signal: AbortSignal.timeout(REQUEST_TIMEOUT)
  })
  expect(response.status, url).toBe(200)
  return response
}

export const fetchPublishedTools = async (version = 'latest') => {
  const { dist } = await (await request(`${PACKAGE_URL}/${version}`)).json()
  const tarball = await (await request(dist.tarball)).arrayBuffer()
  return mcpToolNames(gunzipSync(Buffer.from(tarball)).toString())
}
