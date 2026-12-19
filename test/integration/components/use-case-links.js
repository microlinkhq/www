import fs from 'node:fs'
import { describe, expect, test } from 'vitest'

import { USE_CASES } from '../../../src/components/pages/integrations/use-cases-data'

const pageFilesOf = route =>
  route.startsWith('/docs/')
    ? [`src/content${route}.md`, `src/content${route}/index.md`]
    : [`src/pages${route}.js`, `src/pages${route}/index.js`]

const pageExists = href => pageFilesOf(href).some(file => fs.existsSync(file))

describe('use case guide links', () => {
  test('every use case points at a page that exists', () => {
    const missing = USE_CASES.filter(({ href }) => !pageExists(href))
    expect(missing).toEqual([])
  })

  test('a route with no page file is reported missing', () => {
    expect(pageExists('/no-such-use-case-page')).toBe(false)
    expect(pageExists('/docs/api/getting-started/no-such-doc')).toBe(false)
  })

  test('a docs route served by index.md is reported present', () => {
    expect(pageExists('/docs/guides')).toBe(true)
  })
})
