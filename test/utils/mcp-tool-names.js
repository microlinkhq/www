import { gunzipSync } from 'node:zlib'
import { expect } from 'vitest'

const TOOL_DEFINITION = /name: '(microlink_\w+)'/g
const README_TOOL_BULLET = /^- `microlink_\w+`[^:\n]*:/gm

export const uniqueMatches = (content, pattern) =>
  [...new Set(Array.from(content.matchAll(pattern), ([, name]) => name))].sort()

export const mcpToolNames = source => {
  const bullets = source.match(README_TOOL_BULLET) ?? []
  return [
    ...new Set([
      ...uniqueMatches(source, TOOL_DEFINITION),
      ...uniqueMatches(bullets.join('\n'), /(microlink_\w+)/g)
    ])
  ].sort()
}

const PACKAGE_URL = 'https://registry.npmjs.org/@microlink/mcp/latest'
const REQUEST_TIMEOUT = 15_000

export const PUBLISHED_TOOLS_TIMEOUT = REQUEST_TIMEOUT * 2 + 1_000

const request = async url => {
  const response = await fetch(url, {
    signal: AbortSignal.timeout(REQUEST_TIMEOUT)
  })
  expect(response.status, url).toBe(200)
  return response
}

export const fetchPublishedTools = async () => {
  const { dist } = await (await request(PACKAGE_URL)).json()
  const tarball = await (await request(dist.tarball)).arrayBuffer()
  return mcpToolNames(gunzipSync(Buffer.from(tarball)).toString())
}
