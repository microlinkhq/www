import fs from 'node:fs'
import { describe, expect, test } from 'vitest'

import { USE_CASES } from '../../../src/components/pages/integrations/use-cases-data'

const pageFilesOf = route =>
  route.startsWith('/docs/')
    ? [`src/content${route}.md`, `src/content${route}.mdx`]
    : [`src/pages${route}.js`, `src/pages${route}/index.js`]

describe('use case guide links', () => {
  test('every use case points at a page that exists', () => {
    const missing = USE_CASES.filter(
      ({ href }) => !pageFilesOf(href).some(file => fs.existsSync(file))
    )
    expect(missing).toEqual([])
  })
})
