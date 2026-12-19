import fs from 'node:fs'
import { describe, expect, test } from 'vitest'

import { USE_CASES } from '../../../src/components/pages/integrations/use-cases-data'

const DYNAMIC_ROUTES = {
  '/docs/api/getting-started/mcp':
    'src/content/docs/api/getting-started/mcp.md',
  '/tools/embed-url/spotify': 'src/pages/tools/embed-url/spotify.js'
}

const pageFilesOf = route =>
  DYNAMIC_ROUTES[route]
    ? [DYNAMIC_ROUTES[route]]
    : [`src/pages${route}.js`, `src/pages${route}/index.js`]

describe('use case guide links', () => {
  test('every use case points at a page that exists', () => {
    const missing = USE_CASES.filter(
      ({ href }) => !pageFilesOf(href).some(file => fs.existsSync(file))
    )
    expect(missing).toEqual([])
  })
})
