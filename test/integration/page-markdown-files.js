import { createRequire } from 'node:module'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { afterAll, beforeAll, describe, expect, test, vi } from 'vitest'

const require = createRequire(import.meta.url)

const GATSBY_NODE = path.join(process.cwd(), 'gatsby-node')

const CONTENT = 'Body without a page heading.'

const SITE_NAVIGATION = 'Site navigation'

const DOCS_SIDEBAR = 'Docs sidebar'

const PAGES = {
  '/pricing/': 'Pricing — Microlink',
  '/blog/google-goto/': 'Google Goto URLs, explained — Microlink Blog',
  '/link-preview/': 'Link Preview API: URL Unfurling &amp; Open Graph Metadata',
  '/about/': undefined,
  '/docs/api/parameters/meta/': 'Microlink API: meta — Microlink Docs',
  '/docs/guides/metadata/': 'Microlink Guides: Metadata — Microlink Docs',
  '/docs/sdk/': 'SDK — Microlink Docs'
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

    beforeAll(async () => {
      root = fs.mkdtempSync(path.join(os.tmpdir(), 'page-markdown-'))
      writeFixture(root, 'data/git-timestamps-modified.json', '{}')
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
      expect(readPublic(file)).toBe(`# ${title}\n\n${CONTENT}\n`)
      expect(readPublic('llms.txt')).toContain(
        `[${title}](https://microlink.io/${file})`
      )
    })

    test('names a page that has no title after its path', () => {
      expect(readPublic('about.md')).toBe(`# About\n\n${CONTENT}\n`)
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
      expect(readPublic('404.md')).toContain('# Page not found')
      expect(readPublic('llms.txt')).not.toContain('404')
    })

    test('names a docs page with an empty frontmatter title after its metadata', () => {
      expect(readPublic('docs/sdk.md')).toBe(`# SDK\n\n${CONTENT}\n`)
    })

    test('keeps the frontmatter title of a docs page', () => {
      expect(readPublic('docs/api/parameters/meta.md')).toBe(
        `# meta\n\n${CONTENT}\n`
      )
    })

    test('keeps the frontmatter title of a docs page converted from the main landmark', () => {
      expect(readPublic('docs/guides/metadata.md')).toBe(
        `# Metadata\n\n${CONTENT}\n`
      )
    })
  }
)
