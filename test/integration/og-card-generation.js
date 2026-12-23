import { createRequire } from 'node:module'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import { cardKey } from '../../src/helpers/og-card-cache.js'
import { OG_IMAGE_VERSION } from '../../src/helpers/og-image-version.js'

const require = createRequire(import.meta.url)

const GATSBY_NODE = require.resolve(path.join(process.cwd(), 'gatsby-node'))
const OG = require.resolve('@microlink/og')
const og = require(OG)

const POST = '/blog/a-post/'
const CUSTOMER = '/use-cases/customers/luckynote/'
const PRICING = '/pricing/'

const PAGE_HTML = {
  [POST]:
    '<meta property="og:title" content="A post"/><meta property="article:modified_time" content="2026-02-02"/>',
  [CUSTOMER]: '<meta property="og:title" content="Luckynote"/>',
  [PRICING]:
    '<meta property="og:title" content="Pricing"/><meta property="og:description" content="Plans &amp; prices"/>'
}

const AUTHORS = [
  { key: 'kiko', name: 'Kiko', avatar: 'https://avatars.test/kiko' },
  { key: 'gone', name: 'Gone', avatar: 'https://avatars.test/gone' }
]

const LOGO = 'images/clients/luckynote-icon.png'

const SITEMAP_INDEX =
  '<sitemapindex><sitemap><loc>https://microlink.io/sitemap-0.xml</loc></sitemap></sitemapindex>'

let root
let queries
let calls
let failing
let logs
let graphqlErrors
let pagePaths

const write = (relativePath, content) => {
  const file = path.join(root, relativePath)
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(file, content)
}

const writePage = (pathname, head) =>
  write(
    path.join('public', pathname, 'index.html'),
    `<html><head>${head}</head><body><main id="main-content"><p>Body</p></main></body></html>`
  )

const generate = vi.fn(async options => {
  calls.push(options)
  return options.pathnames.flatMap(pathname => {
    if (failing.includes(pathname)) {
      options.onError(pathname, new Error('boom'))
      return []
    }
    const slug = og.slug(pathname)
    fs.writeFileSync(path.join(options.outDir, `${slug}.png`), slug)
    return { pathname, slug }
  })
})

const graphql = async query => {
  queries.push(query)
  if (graphqlErrors && query.includes('allAuthorsYaml')) {
    return { errors: graphqlErrors }
  }
  return {
    data: {
      allSitePage: {
        nodes: pagePaths.map(path => ({ path }))
      },
      allMdx: {
        nodes: [
          {
            fields: { slug: POST },
            frontmatter: { authors: ['kiko', 'gone', 'unknown'] }
          }
        ],
        edges: []
      },
      allAuthorsYaml: { nodes: AUTHORS }
    }
  }
}

const build = async () => {
  logs = { info: [], warn: [], panic: [] }
  queries = []
  calls = []
  delete require.cache[GATSBY_NODE]
  await require(GATSBY_NODE).onPostBuild({
    graphql,
    reporter: {
      info: message => logs.info.push(message),
      warn: message => logs.warn.push(message),
      panicOnBuild: message => logs.panic.push(message)
    }
  })
}

const ogPanics = () => logs.panic.filter(message => message.startsWith('OG'))

const metadataFor = pathname => calls[0].metadata(pathname)

const manifest = () =>
  JSON.parse(
    fs.readFileSync(
      path.join(root, 'node_modules/.cache/og-cards.json'),
      'utf8'
    )
  )

beforeEach(() => {
  root = fs.mkdtempSync(path.join(os.tmpdir(), 'og-cards-'))
  failing = []
  graphqlErrors = undefined
  pagePaths = [...Object.keys(PAGE_HTML), '/404/']
  write('data/git-timestamps-modified.json', '{}')
  write('public/sitemap-index.xml', SITEMAP_INDEX)
  write(
    'public/sitemap-0.xml',
    '<urlset><url><loc>https://microlink.io</loc></url></urlset>'
  )
  write(path.join('public', LOGO), 'logo')
  for (const [pathname, head] of Object.entries(PAGE_HTML)) {
    writePage(pathname, head)
  }
  vi.spyOn(process, 'cwd').mockReturnValue(root)
  vi.stubGlobal('fetch', async url =>
    url.endsWith('gone')
      ? new Response('', { status: 404 })
      : new Response('face', { headers: { 'content-type': 'image/png' } })
  )
  require.cache[OG] = { exports: { ...og, generate } }
})

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
  delete require.cache[OG]
  delete require.cache[GATSBY_NODE]
  fs.rmSync(root, { recursive: true, force: true })
})

describe('og card generation', () => {
  test('queries post authors and the authors directory', async () => {
    await build()
    const query = queries.find(query => query.includes('allAuthorsYaml'))
    expect(query).toMatch(/frontmatter \{ authors \}/)
    expect(query).toMatch(/allAuthorsYaml \{ nodes \{ key name avatar \} \}/)
  })

  test('renders every page into public/images/og on the site host', async () => {
    await build()
    expect(calls).toHaveLength(1)
    expect(calls[0].pathnames).toEqual([POST, CUSTOMER, PRICING])
    expect(calls[0].host).toBe('microlink.io')
    expect(calls[0].outDir).toBe(path.join(root, 'public', 'images', 'og'))
  })

  test('describes each card with its page metadata', async () => {
    await build()
    expect(metadataFor(PRICING)).toEqual({
      title: 'Pricing',
      description: 'Plans & prices',
      date: undefined,
      authors: undefined,
      customer: undefined
    })
    expect(metadataFor(POST)).toEqual({
      title: 'A post',
      description: undefined,
      date: '2026-02-02',
      authors: [
        {
          name: 'Kiko',
          avatar: `data:image/png;base64,${Buffer.from('face').toString(
            'base64'
          )}`
        },
        { name: 'Gone', avatar: undefined }
      ],
      customer: undefined
    })
    expect(metadataFor(CUSTOMER).customer).toEqual({
      name: 'Luckynote',
      logo: `data:image/png;base64,${Buffer.from('logo').toString('base64')}`
    })
    expect(metadataFor('/missing/')).toBeUndefined()
  })

  test('warns when an author avatar cannot be inlined', async () => {
    await build()
    expect(logs.warn).toContain(
      'OG avatar for Gone dropped: https://avatars.test/gone responded with 404'
    )
  })

  test('warns when a customer logo cannot be inlined', async () => {
    await build()
    expect(logs.warn).toContainEqual(
      expect.stringContaining(
        'OG customer logo /images/clients/mymahi-icon.png dropped: '
      )
    )
  })

  test('keys each card by the inputs that change its picture', async () => {
    await build()
    expect(manifest().pricing).toBe(
      cardKey([OG_IMAGE_VERSION, 'microlink.io', PRICING, metadataFor(PRICING)])
    )
  })

  test('renders again only the cards whose page changed', async () => {
    await build()
    expect(logs.info).toContain('OG images: rendered 3, reused 0')
    writePage(PRICING, '<meta property="og:title" content="New price"/>')
    await build()
    expect(calls[0].pathnames).toEqual([PRICING])
    expect(logs.info).toContain('OG images: rendered 1, reused 2')
    expect(ogPanics()).toEqual([])
  })

  test('warns about the cards that did not generate', async () => {
    failing = [PRICING]
    await build()
    expect(logs.warn).toContain('OG /pricing/: boom')
    expect(logs.warn).toContain(
      'OG images: 1/3 cards did not generate (see the warnings above).'
    )
    expect(ogPanics()).toEqual([])
  })

  test('fails the build when every card fails', async () => {
    failing = Object.keys(PAGE_HTML)
    await build()
    expect(ogPanics()).toEqual(['OG images: every card failed to generate'])
  })

  test('counts reused cards as ready when every new one fails', async () => {
    await build()
    writePage(PRICING, '<meta property="og:title" content="New price"/>')
    failing = [PRICING]
    await build()
    expect(ogPanics()).toEqual([])
  })

  test('passes a build that has no page to render', async () => {
    pagePaths = []
    await build()
    expect(ogPanics()).toEqual([])
  })

  test('fails the build when generation crashes', async () => {
    generate.mockRejectedValueOnce(new Error('no fonts'))
    await build()
    expect(ogPanics()).toEqual(['OG images: generation failed: no fonts'])
  })

  test('fails the build when the pages cannot be queried', async () => {
    graphqlErrors = ['broken']
    await build()
    expect(ogPanics()).toEqual(['OG images: failed to query pages'])
    expect(calls).toEqual([])
  })

  test('every blog author key resolves in data/authors.yaml', () => {
    vi.restoreAllMocks()
    const read = file => fs.readFileSync(path.join(process.cwd(), file), 'utf8')
    const knownKeys = new Set(
      [...read('data/authors.yaml').matchAll(/^- key: (\S+)$/gm)].map(
        match => match[1]
      )
    )
    const blogDir = path.join(process.cwd(), 'src', 'content', 'blog')
    const postAuthorKeys = fs
      .readdirSync(blogDir)
      .filter(file => file.endsWith('.md'))
      .flatMap(file => {
        const [, frontmatter = ''] = fs
          .readFileSync(path.join(blogDir, file), 'utf8')
          .split(/^---$/m)
        const [, block = ''] =
          frontmatter.match(/^authors:\n((?: +- .+\n?)+)/m) || []
        return [...block.matchAll(/- (\S+)/g)].map(match => ({
          file,
          key: match[1]
        }))
      })
    expect(postAuthorKeys.length).toBeGreaterThan(0)
    expect(postAuthorKeys.filter(({ key }) => !knownKeys.has(key))).toEqual([])
  })
})
