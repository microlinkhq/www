import { expect, test } from 'vitest'

import { TOOLS } from '../../../../../src/components/pages/integrations/examples-data'
import {
  PUBLISHED_TOOLS_TIMEOUT,
  fetchPublishedTools
} from '../../../../utils/mcp-tool-names'

test(
  'every example tool is a tool the published MCP server exposes',
  async () => {
    const published = await fetchPublishedTools()
    const missing = TOOLS.map(({ tool }) => `microlink_${tool}`).filter(
      name => !published.includes(name)
    )
    expect(missing).toEqual([])
  },
  PUBLISHED_TOOLS_TIMEOUT
)
