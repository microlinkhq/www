import { describe, expect, test } from 'vitest'

import { pageExists } from '../../../scripts/fetch-data/page-exists'

describe('page exists', () => {
  test.each([
    '/',
    '/metadata',
    '/metadata/',
    '/metadata?source=integrations#top',
    '/%6Detadata',
    '/docs%2Fguides',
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
    '/%2E%2E%2F%2E%2E%2Fgatsby-node',
    '/integrations/%2E%2E%2Fmetadata',
    '/%zz'
  ])('reports %j as missing', href => {
    expect(pageExists(href)).toBe(false)
  })
})
