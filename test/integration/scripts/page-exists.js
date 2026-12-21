import { describe, expect, test } from 'vitest'

import { pageExists } from '../../../scripts/fetch-data/page-exists'

describe('page exists', () => {
  test.each([
    '/',
    '/metadata',
    '/metadata/',
    '/metadata?source=integrations#top',
    '/%6Detadata',
    '/docs/guides',
    '/docs/api/getting-started/mcp',
    '/blog/automate-open-graph-audit',
    '/about'
  ])('finds the page %j is served from', href => {
    expect(pageExists(href)).toBe(true)
  })

  test.each([
    '/no-such-use-case-page',
    '/docs/api/getting-started/no-such-doc',
    '/fragments/changelog',
    '/../../gatsby-node',
    '/%zz'
  ])('reports %j as missing', href => {
    expect(pageExists(href)).toBe(false)
  })
})
