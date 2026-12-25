import { createRequire } from 'node:module'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {
  afterAll,
  afterEach,
  beforeAll,
  describe,
  expect,
  test,
  vi
} from 'vitest'

import {
  loadSearchIndex,
  searchMarkdown
} from '../../src/helpers/site-search.js'

const require = createRequire(import.meta.url)

const GATSBY_NODE = path.join(process.cwd(), 'gatsby-node')

const FRONT_MATTER = /^---\nagent:\n(?: {2}.+\n)+---\n\n/

const CONTENT = 'Body without a page heading.'

const SITE_NAVIGATION = 'Site navigation'

const DOCS_SIDEBAR = 'Docs sidebar'

const PAGES = {
  '/': undefined,
  '/pricing/': 'Pricing - Microlink',
  '/blog/google-goto/': 'Google Goto URLs, explained - Microlink Blog',
  '/link-preview/': 'Link Preview API: URL Unfurling &amp; Open Graph Metadata',
  '/about/': undefined,
  '/docs/api/parameters/meta/': 'Microlink API: meta - Microlink Docs',
  '/docs/guides/metadata/': 'Microlink Guides: Metadata - Microlink Docs',
  '/docs/sdk/': 'SDK - Microlink Docs'
}

const PAGE_WITHOUT_HTML = '/brand-assets/'

const ERROR_PAGES = ['/404/', '/404.html']

const DOCS_TITLES = {
  '/docs/api/parameters/meta/': 'meta',
  '/docs/guides/metadata/': 'Metadata',
  '/docs/sdk/': ''
}

const DOCS_PAGE_WITHOUT_ARTICLE = '/docs/guides/metadata/'

const PAGE_WITHOUT_LANDMARK = '/about/'

const STALE_MARKDOWN = [
  '404.html.md',
  'removed-page.md',
  'docs/removed-guide.md'
]

const STATIC_MARKDOWN = {
  'auth.md': '# Auth\n\nCopied from static.\n',
  'guides/static-note.md': '# Static note\n\nCopied from static.\n'
}

const HIDDEN_MARKDOWN = [
  '.well-known/agent-skills/demo/SKILL.md',
  '.draft.md',
  'docs/.notes.md'
]

const MARKDOWN_NAMED_DIRECTORY = 'release.md/index.html'

const apiClients = []

const createApiClient = options => {
  apiClients.push(options)
  return {
    request: () => {
      throw new Error('the build asked the API for a page')
    }
  }
}

const bodyOf = pathname => {
  if (pathname === PAGE_WITHOUT_LANDMARK) return `<p>${CONTENT}</p>`
  const isArticle =
    pathname.startsWith('/docs/') && pathname !== DOCS_PAGE_WITHOUT_ARTICLE
  const content = isArticle
    ? `<aside>${DOCS_SIDEBAR}</aside><article data-docs-content><p>${CONTENT}</p></article>`
    : `<p>${CONTENT}</p>`
  return `<nav>${SITE_NAVIGATION}</nav><main id="main-content">${content}</main>`
}

const graphql = async query =>
  query.includes('allAuthorsYaml')
    ? { errors: ['no OG cards in this test'] }
    : {
        data: {
          allSitePage: {
            nodes: [...Object.keys(PAGES), PAGE_WITHOUT_HTML, ...ERROR_PAGES].map(
              pathname => ({ path: pathname })
            )
          },
          allMdx: {
            edges: Object.entries(DOCS_TITLES).map(([slug, title]) => ({
              node: { fields: { slug }, frontmatter: { title } }
            }))
          }
        }
      }

const SITEMAP_URL =
  '<url><loc>https://microlink.io/pricing</loc><lastmod>2026-12-01T00:00:00.000Z</lastmod></url>'

const SITEMAP_CHUNK = `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${SITEMAP_URL}</urlset>`

const SITEMAP_INDEX =
  '<?xml version="1.0" encoding="UTF-8"?><sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><sitemap><loc>https://microlink.io/sitemap-0.xml</loc></sitemap></sitemapindex>'

const writeFixture = (root, relativePath, content) => {
  const file = path.join(root, relativePath)
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(file, content)
}

describe.each(['production', 'preview'])(
  'page markdown files on a %s build',
  vercelEnv => {
    let root
    let panics

    const readPublic = file =>
      fs.readFileSync(path.join(root, 'public', file), 'utf8')

    const readPage = file => {
      const page = readPublic(file)
      expect(page, `${file} advertises the search`).toMatch(FRONT_MATTER)
      return page.replace(FRONT_MATTER, '')
    }

    beforeAll(async () => {
      root = fs.mkdtempSync(path.join(os.tmpdir(), 'page-markdown-'))
      writeFixture(root, 'data/git-timestamps-modified.json', '{}')
      writeFixture(root, 'public/sitemap-index.xml', SITEMAP_INDEX)
      writeFixture(root, 'public/sitemap-0.xml', SITEMAP_CHUNK)
      for (const file of STALE_MARKDOWN) {
        writeFixture(root, path.join('public', file), '# Old build\n')
      }
      for (const [file, content] of Object.entries(STATIC_MARKDOWN)) {
        writeFixture(root, path.join('static', file), content)
        writeFixture(root, path.join('public', file), content)
      }
      for (const file of HIDDEN_MARKDOWN) {
        writeFixture(root, path.join('public', file), '# Hidden\n')
      }
      writeFixture(
        root,
        path.join('public', MARKDOWN_NAMED_DIRECTORY),
        '<html></html>'
      )
      for (const [pathname, title] of Object.entries(PAGES)) {
        const meta = title
          ? `<meta property="og:title" content="${title}"/>`
          : ''
        writeFixture(
          root,
          path.join('public', pathname, 'index.html'),
          `<html><head>${meta}</head><body>${bodyOf(pathname)}</body></html>`
        )
      }

      apiClients.length = 0
      panics = []
      const reporter = {
        info: () => {},
        warn: () => {},
        panicOnBuild: message => panics.push(message)
      }
      vi.stubEnv('VERCEL_ENV', vercelEnv)
      vi.spyOn(process, 'cwd').mockReturnValue(root)
      require.cache[require.resolve('microlink.io')] = {
        exports: createApiClient
      }
      delete require.cache[require.resolve(GATSBY_NODE)]

      await require(GATSBY_NODE).onPostBuild({ graphql, reporter })
    })

    afterAll(() => {
      vi.restoreAllMocks()
      vi.unstubAllEnvs()
      delete require.cache[require.resolve('microlink.io')]
      delete require.cache[require.resolve(GATSBY_NODE)]
      fs.rmSync(root, { recursive: true, force: true })
    })

    test.each([
      ['pricing.md', 'Pricing'],
      ['blog/google-goto.md', 'Google Goto URLs, explained'],
      [
        'link-preview.md',
        'Link Preview API: URL Unfurling & Open Graph Metadata'
      ]
    ])('%s opens with the name llms.txt lists it under', (file, title) => {
      expect(readPage(file)).toBe(`# ${title}\n\n${CONTENT}\n`)
      expect(readPublic('llms.txt')).toContain(
        `[${title}](https://microlink.io/${file})`
      )
    })

    test('writes sitemap.xml with the urls the sitemap index lists', () => {
      expect(readPublic('sitemap.xml')).toBe(SITEMAP_CHUNK)
    })

    test('names a page that has no title after its path', () => {
      expect(readPage('about.md')).toBe(`# About\n\n${CONTENT}\n`)
    })

    test('never creates an API client', () => {
      expect(apiClients).toEqual([])
    })

    test('fails the build for a page that has no built HTML', () => {
      expect(panics).toEqual([
        'No content to convert to markdown for /brand-assets',
        'OG images: failed to query pages'
      ])
      expect(fs.existsSync(path.join(root, 'public', 'brand-assets.md'))).toBe(
        false
      )
      expect(readPublic('llms.txt')).not.toContain('brand-assets')
    })

    test('leaves out the navigation around the content', () => {
      for (const file of [
        'pricing.md',
        'docs/guides/metadata.md',
        'docs/sdk.md'
      ]) {
        expect(readPublic(file), file).not.toContain(SITE_NAVIGATION)
      }
      expect(readPublic('docs/sdk.md')).not.toContain(DOCS_SIDEBAR)
    })

    test('leaves the error page out and keeps its recovery page', () => {
      expect(fs.existsSync(path.join(root, 'public', '404.html.md'))).toBe(
        false
      )
      expect(readPage('404.md')).toMatch(/^# Page not found\n/)
      expect(readPublic('llms.txt')).not.toContain('404')
    })

    test.each(STALE_MARKDOWN)('removes %s left by an earlier build', file => {
      expect(fs.existsSync(path.join(root, 'public', file))).toBe(false)
    })

    test.each(Object.entries(STATIC_MARKDOWN))(
      'keeps %s copied from static',
      (file, content) => {
        expect(readPublic(file)).toBe(content)
      }
    )

    test.each(HIDDEN_MARKDOWN)('keeps %s under a hidden path', file => {
      expect(readPublic(file)).toBe('# Hidden\n')
    })

    test('keeps a directory whose name ends in .md', () => {
      expect(readPublic(MARKDOWN_NAMED_DIRECTORY)).toBe('<html></html>')
    })

    test('writes the markdown of every built page', () => {
      for (const file of [
        'pricing.md',
        'blog/google-goto.md',
        'link-preview.md',
        'about.md',
        'index.md',
        'docs/api/parameters/meta.md',
        'docs/guides/metadata.md',
        'docs/sdk.md',
        '404.md'
      ]) {
        expect(fs.existsSync(path.join(root, 'public', file)), file).toBe(true)
      }
    })

    test('names a docs page with an empty frontmatter title after its metadata', () => {
      expect(readPage('docs/sdk.md')).toBe(`# SDK\n\n${CONTENT}\n`)
    })

    test('lists the home page under its own route', () => {
      expect(readPublic('llms.txt')).toContain(
        `[${readPage('index.md')
          .split('\n')[0]
          .slice(2)}](https://microlink.io/index.md)`
      )
      expect(readPage('index.md')).toMatch(/^# Home\n/)
    })

    test('keeps the frontmatter title of a docs page', () => {
      expect(readPage('docs/api/parameters/meta.md')).toBe(
        `# meta\n\n${CONTENT}\n`
      )
    })

    test('keeps the frontmatter title of a docs page converted from the main landmark', () => {
      expect(readPage('docs/guides/metadata.md')).toBe(
        `# Metadata\n\n${CONTENT}\n`
      )
    })

    test('indexes the built pages for the search endpoint', () => {
      const index = loadSearchIndex(
        fs.readFileSync(path.join(root, 'api', '_site-search.json'), 'utf8')
      )
      expect(searchMarkdown(index, 'google goto')).toBe(
        `# Search results\n\n## [Google Goto URLs, explained](https://microlink.io/blog/google-goto.md)\n\n**Google Goto URLs, explained**\n\n${CONTENT}\n`
      )
    })
  }
)

describe('page markdown files of a broken build', () => {
  let root
  let panics

  const build = async graphql => {
    root = fs.mkdtempSync(path.join(os.tmpdir(), 'page-markdown-'))
    writeFixture(root, 'public/sitemap-index.xml', SITEMAP_INDEX)
    writeFixture(root, 'public/sitemap-0.xml', SITEMAP_CHUNK)
    panics = []
    vi.spyOn(process, 'cwd').mockReturnValue(root)
    delete require.cache[require.resolve(GATSBY_NODE)]

    await require(GATSBY_NODE).onPostBuild({
      graphql,
      reporter: {
        info: () => {},
        warn: () => {},
        panicOnBuild: message => panics.push(message)
      }
    })
  }

  afterEach(() => {
    vi.restoreAllMocks()
    delete require.cache[require.resolve(GATSBY_NODE)]
    fs.rmSync(root, { recursive: true, force: true })
  })

  test('writes no index when the pages cannot be queried', async () => {
    await build(async () => ({ errors: ['broken'] }))

    expect(panics).toContain('Error while generating page markdown files')
    expect(fs.existsSync(path.join(root, 'public', 'llms.txt'))).toBe(false)
  })

  test('names the home page when it has no content', async () => {
    await build(async query =>
      query.includes('allAuthorsYaml')
        ? { errors: [] }
        : {
            data: {
              allSitePage: { nodes: [{ path: '/' }] },
              allMdx: { edges: [] }
            }
          }
    )

    expect(panics).toContain('No content to convert to markdown for /')
  })
})
