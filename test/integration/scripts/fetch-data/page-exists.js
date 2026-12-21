import fs from 'node:fs'
import { createRequire } from 'node:module'
import os from 'node:os'
import path from 'node:path'
import { afterAll, describe, expect, test } from 'vitest'

import {
  CONTENT_EXTENSIONS,
  SKILLS_CONTENT_DIR,
  isFetchedPage,
  missingCheckedInPages,
  pageExists
} from '../../../../scripts/fetch-data/page-exists'

const require = createRequire(import.meta.url)

const SOURCE_FILES = [
  'src/pages/jsx-page.jsx',
  'src/pages/ts-page.ts',
  'src/pages/tsx-page.tsx',
  'src/pages/tsx-index/index.tsx',
  'src/pages/declared.d.js',
  'src/pages/_underscore/index.js',
  'src/pages/_partial.js',
  'src/pages/.hidden.js',
  'src/pages/template-card.js',
  'src/pages/card.test.js',
  'src/pages/card.spec.tsx',
  'src/pages/types.d.ts',
  'src/pages/__tests__/case.js',
  'src/pages/__tests__/index.js',
  'src/content/mdx-doc.mdx',
  'src/content/mdx-index/index.mdx',
  `${SKILLS_CONTENT_DIR}/fetched-skill.md`,
  `${SKILLS_CONTENT_DIR}/mdx-skill.mdx`,
  `${SKILLS_CONTENT_DIR}/index.md`,
  `${SKILLS_CONTENT_DIR}/null.md`,
  'src/pages/index/index.js',
  `${SKILLS_CONTENT_DIR}/nested/fetched-skill.md`
]

const SOURCES_ROOT = fs.mkdtempSync(path.join(os.tmpdir(), 'page-exists-'))

SOURCE_FILES.forEach(file => {
  const target = path.join(SOURCES_ROOT, file)
  fs.mkdirSync(path.dirname(target), { recursive: true })
  fs.writeFileSync(target, '')
})

afterAll(() => fs.rmSync(SOURCES_ROOT, { recursive: true, force: true }))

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
    '/%2E%2Fmetadata',
    '/docs/%2E%2Fguides',
    '/docs/guides/index',
    '/blog/index',
    '/index',
    '/%zz'
  ])('reports %j as missing', href => {
    expect(pageExists(href)).toBe(false)
  })

  test.each([
    '/jsx-page',
    '/ts-page',
    '/tsx-page',
    '/tsx-index',
    '/declared.d',
    '/_underscore',
    '/mdx-doc',
    '/mdx-index',
    '/skills/fetched-skill',
    '/skills/fetched-skill/',
    '/skills/mdx-skill',
    '/skills/index',
    '/skills/null',
    '/index'
  ])('finds the page %j is built from a source file', href => {
    expect(pageExists(href, SOURCES_ROOT)).toBe(true)
  })

  test.each([
    '/_partial',
    '/.hidden',
    '/template-card',
    '/card.test',
    '/card.spec',
    '/types.d',
    '/__tests__/case',
    '/__tests__',
    '/skills/no-such-skill',
    '/fetched-skill',
    '/docs/fetched-skill',
    '/skills/nested/fetched-skill',
    '/tsx-index/index',
    '/mdx-index/index'
  ])('reports %j as missing when gatsby builds no page from its file', href => {
    expect(pageExists(href, SOURCES_ROOT)).toBe(false)
  })

  test('reads content with the extensions gatsby-plugin-mdx compiles', () => {
    const { plugins } = require('../../../../gatsby-config')
    const mdx = plugins.find(plugin => plugin.resolve === 'gatsby-plugin-mdx')
    expect([...CONTENT_EXTENSIONS].sort()).toEqual(
      [...mdx.options.extensions].sort()
    )
  })
})

describe('fetched page', () => {
  test.each([
    '/skills/fetched-skill',
    '/skills/fetched-skill/',
    '/skills/%6Detascraper'
  ])('knows %j is built from data fetched at build time', href => {
    expect(isFetchedPage(href)).toBe(true)
  })

  test.each([
    '/metadata',
    '/skills',
    '/docs/skills/x',
    '/integrations',
    '/skills/a/b',
    '/skills/%2E%2E',
    '/skills/%2E',
    '/skills/%2E%2F',
    '/skills/%2E%2E%2F',
    '/skills/x/%2E%2E%2Fy'
  ])('knows %j is built from checked-in source', href => {
    expect(isFetchedPage(href)).toBe(false)
  })
})

describe('missing checked-in pages', () => {
  test('lists links to checked-in routes with no page, and skips fetched pages', () => {
    const links = [
      { text: 'metadata', href: '/metadata' },
      { text: 'gone', href: '/no-such-use-case-page' },
      { text: 'skill', href: '/skills/not-fetched-here' },
      { text: 'index alias', href: '/blog/index' },
      { text: 'nested skill', href: '/skills/a/b' },
      { text: 'skill dot segment', href: '/skills/x/%2E%2E%2Fy' },
      { text: 'skill dot name', href: '/skills/%2E%2F' },
      { text: 'skill double dot name', href: '/skills/%2E%2E%2F' }
    ]
    expect(missingCheckedInPages(links)).toEqual([
      links[1],
      links[3],
      links[4],
      links[5],
      links[6],
      links[7]
    ])
  })
})
