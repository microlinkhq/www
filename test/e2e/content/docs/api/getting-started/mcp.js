import { readFileSync } from 'node:fs'
import path from 'node:path'
import { expect, test } from 'vitest'

import {
  PUBLISHED_TOOLS_TIMEOUT,
  fetchPublishedTools,
  uniqueMatches
} from '../../../../../utils/mcp-tool-names'

const PAGE_PATH = path.resolve('src/content/docs/api/getting-started/mcp.md')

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
  PUBLISHED_TOOLS_TIMEOUT
)
