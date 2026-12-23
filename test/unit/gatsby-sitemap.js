import { describe, expect, test } from 'vitest'

import config from '../../gatsby-config.js'

const sitemap = config.plugins.find(
  plugin => plugin.resolve === 'gatsby-plugin-sitemap'
)

const serialize = sitemap.options.serialize

test('a sitemap url without lastmod fails the build', () => {
  expect(() => serialize({ path: '/pricing', lastmod: null })).toThrow(
    "not lastmod found for '/pricing'"
  )
})

test('a sitemap url keeps the lastmod it was given', () => {
  const lastmod = '2026-12-01T00:00:00.000Z'
  expect(serialize({ path: '/pricing', lastmod })).toEqual({
    url: '/pricing',
    lastmod
  })
})

const resolve = ({ pages = [], mdx = [], files = [] }) =>
  sitemap.options.resolvePages({
    allSitePage: { nodes: pages.map(path => ({ path })) },
    allMdx: { edges: mdx.map(node => ({ node })) },
    allFile: { nodes: files }
  })

const pageFile = ({
  relativeDirectory = '',
  name,
  lastmod,
  mtime = '2020-01-01'
}) => ({
  relativeDirectory,
  name,
  mtime,
  fields: { lastmod }
})

describe('sitemap pages', () => {
  test('dates a content page from its lastmod before its frontmatter date', () => {
    const pages = resolve({
      pages: ['/blog/a', '/blog/b', '/'],
      mdx: [
        {
          fields: { slug: '/blog/a/', lastmod: '2026-01-02' },
          frontmatter: { date: '2025-01-01' }
        },
        {
          fields: { slug: '/blog/b/' },
          frontmatter: { date: '2025-02-02' }
        },
        { fields: { slug: '/', lastmod: '2026-03-03' }, frontmatter: {} }
      ]
    })
    expect(pages).toEqual([
      { path: '/blog/a', lastmod: '2026-01-02' },
      { path: '/blog/b', lastmod: '2025-02-02' },
      { path: '/', lastmod: '2026-03-03' }
    ])
  })

  test('dates a page from the file that declares it', () => {
    const pages = resolve({
      pages: ['/', '/pricing', '/tools', '/tools/embed', '/tools/embed/x'],
      files: [
        pageFile({ name: 'index', lastmod: 'root' }),
        pageFile({ name: 'pricing', lastmod: 'pricing' }),
        pageFile({ relativeDirectory: 'tools', name: 'index', lastmod: 'hub' }),
        pageFile({ relativeDirectory: 'tools', name: 'embed', mtime: 'mtime' }),
        pageFile({
          relativeDirectory: 'tools\\embed',
          name: 'x',
          lastmod: 'windows'
        })
      ]
    })
    expect(pages.map(page => page.lastmod)).toEqual([
      'root',
      'pricing',
      'hub',
      'mtime',
      'windows'
    ])
  })

  test('prefers the content date over the page file date', () => {
    const pages = resolve({
      pages: ['/api'],
      mdx: [{ fields: { slug: '/api/', lastmod: 'content' } }],
      files: [pageFile({ name: 'api', lastmod: 'file' })]
    })
    expect(pages).toEqual([{ path: '/api', lastmod: 'content' }])
  })

  test('keeps the date of a route that a later entry does not date', () => {
    const pages = resolve({
      pages: ['/a', '/b'],
      mdx: [
        { fields: { slug: '/a', lastmod: 'content' } },
        { fields: { slug: '/a/' }, frontmatter: {} }
      ],
      files: [
        pageFile({ name: 'b', lastmod: 'file' }),
        pageFile({ relativeDirectory: 'b', name: 'index', mtime: null })
      ]
    })
    expect(pages.map(page => page.lastmod)).toEqual(['content', 'file'])
  })

  test('ignores a content entry without a slug', () => {
    const pages = resolve({
      pages: ['/a'],
      mdx: [{ frontmatter: { date: '2025-01-01' } }]
    })
    expect(pages).toEqual([{ path: '/a', lastmod: null }])
  })

  test('leaves a page nothing dates without lastmod', () => {
    expect(resolve({ pages: ['/nowhere'] })).toEqual([
      { path: '/nowhere', lastmod: null }
    ])
  })

  test('leaves out embed provider pages that are not indexable', () => {
    const pages = resolve({
      pages: [
        '/tools/embed-url',
        '/tools/embed-url/youtube',
        '/tools/embed-url/youtube/',
        '/tools/embed-url/nope',
        '/tools/embed-url/nope/'
      ]
    })
    expect(pages.map(page => page.path)).toEqual([
      '/tools/embed-url',
      '/tools/embed-url/youtube',
      '/tools/embed-url/youtube/'
    ])
  })
})
