import { createProcessor } from '@mdx-js/mdx'
import {
  existsSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync
} from 'fs'
import { slug } from 'github-slugger'
import { tmpdir } from 'os'
import path from 'path'
import { visit } from 'unist-util-visit'
import { expect, test } from 'vitest'

import { dists } from '../../scripts/fetch-data/clean'
import { SKILL_CATEGORY } from '../../src/components/pages/skills/taxonomy'
import mdxOptions from '../../src/plugins/mdx-options'

const ROOT = path.resolve(__dirname, '../..')
const CONTENT_DIR = path.join(ROOT, 'src/content')
const SRC_DIR = path.join(ROOT, 'src')
const PAGES_DIR = path.join(ROOT, 'src/pages')
const COMPONENTS_DIR = path.join(ROOT, 'src/components')
const SKILLS_DIR = path.join(ROOT, 'data/skills-content')
const STATIC_DIR = path.join(ROOT, 'static')
const VERCEL_CONFIG = path.join(ROOT, 'vercel.json')

const MARKDOWN_EXTENSION = /\.mdx?$/
const SCRIPT_EXTENSION = /\.js$/
const SITE_ORIGIN = String.raw`(?:(?:https?:)?\/\/(?:www\.)?microlink\.io)?`
const SITE_PATH = String.raw`(\/(?!\/)[^)\s]*)`
const LINK_TITLE = String.raw`(?:\s+(?:"[^"]*"|'[^']*'))?`
const OPTIONAL_INTERNAL = String.raw`(?:${SITE_ORIGIN}${SITE_PATH}|[^)\s]*)`
const NESTED_IMAGE_LINK = String.raw`\[!\[[^\]]*\]\(${OPTIONAL_INTERNAL}${LINK_TITLE}\)\]\(${OPTIONAL_INTERNAL}${LINK_TITLE}\)`
const MARKDOWN_LINK = new RegExp(
  String.raw`${NESTED_IMAGE_LINK}|\[[^\]]*\]\(${SITE_ORIGIN}${SITE_PATH}${LINK_TITLE}\)|href=["']${SITE_ORIGIN}(\/(?!\/)[^"']*)["']|^\[[^\]]+\]:\s*${SITE_ORIGIN}(\/(?!\/)\S+)`,
  'gm'
)
const JSX_LINK = new RegExp(
  String.raw`\b(?:href(?:=|: )|docsHref(?:=|: )|productHref: |DOCS_HREF = )'${SITE_ORIGIN}(\/(?!\/)[^']*)'|\[[^\]\n]*\]\(${SITE_ORIGIN}(\/(?!\/)[^)\s]*)\)`,
  'g'
)
const PATH_SUFFIX = /[?#].*$/
const ANCHOR = /#(.+)$/
const FRONTMATTER = /^---\n[\s\S]*?\n---\n/
const HEADING_TAG = /^H[1-6]$/
const DOM_TAG = /^[a-z]/
const LITERAL_ID = /(?<![\w-])id=["']([^"']+)["']/g
const IMPORT = /^import\s+([^'"]*?)\s+from\s+['"]([^'"]+)['"]/gm
const STRING_LITERAL = /^\s*["'](.*)["']\s*$/
const JSX_COMMENT = /\{\s*\/\*[\s\S]*?\*\/\s*\}/g
const PAGE_COMPONENT = 'components/pages/'
const REQUEST_CARD_ID = /<RequestCard\s+id=["']([^"']+)["']/g
const FRAGMENTS_ROUTE = '/fragments/'
const HASH_LINK = new RegExp(
  String.raw`\]\((#[^)\s]+)${LINK_TITLE}\)|href=["'](#[^"']+)["']|^\[[^\]]+\]:\s*(#\S+)`,
  'gm'
)
const CODE =
  /^[ \t]*(`{3,}|~{3,})[\s\S]*?^[ \t]*\1|(?<!`)(`+)(?!`)(?:(?!\n[ \t]*\n)[\s\S])*?(?<!`)\2(?!`)/gm
const ANCHOR_PARSE_TIMEOUT = 60_000
const TRAILING_SLASH = /(.)\/+$/
const DYNAMIC_SEGMENT = /[[:*(]/
const NAMED_SEGMENT = /^\/[\w/-]*:\w+/
const GATSBY_SITEMAP_INDEX = '/sitemap-index.xml'
const SITEMAP_URLSET = '/sitemap.xml'
const LLMS_INDEX = '/llms.txt'
const ABSOLUTE_SITE_LINK =
  /(?:\]\(|\bhref(?:=|: ?)\{?\s*["'`])(?:https?:)?\/\/(?:www\.)?microlink\.io([/?#][^)"'`\s]*)?(?=[)"'`\s])/g
const SAMPLE_OUTPUT_FILES = new Set([
  'src/components/pages/markdown/lang/markdown-demo.js'
])

const listFiles = (dir, extension) =>
  existsSync(dir)
    ? readdirSync(dir, { recursive: true, withFileTypes: true })
      .filter(entry => extension.test(entry.name))
      .map(entry => path.join(entry.parentPath, entry.name))
    : []

const toRoute = (dir, file, extension) =>
  path
    .relative(dir, file)
    .replace(extension, '')
    .replace(/(^|\/)index$/, '')
    .replace(/^/, '/')

const safeDecode = (value, decode = decodeURI) => {
  try {
    return decode(value)
  } catch {
    return value
  }
}

const normalize = link =>
  safeDecode(link.replace(PATH_SUFFIX, '')).replace(TRAILING_SLASH, '$1')

const isUnconditionalRedirect = redirect => !redirect.has && !redirect.missing

const unconditionalRedirects = JSON.parse(
  readFileSync(VERCEL_CONFIG, 'utf8')
).redirects.filter(isUnconditionalRedirect)

const staticRedirects = new Set(
  unconditionalRedirects
    .map(({ source }) => source)
    .filter(source => !DYNAMIC_SEGMENT.test(source))
    .map(normalize)
)

const toRedirectPattern = source =>
  new RegExp(
    `^${source
      .replace(/[.]/g, '\\.')
      .replace(/\/:\w+\*/g, '(?:/.*)?')
      .replace(/:\w+/g, '[^/]+')}$`
  )

const dynamicRedirects = unconditionalRedirects
  .map(({ source }) => source)
  .filter(source => NAMED_SEGMENT.test(source))
  .map(toRedirectPattern)

const isRedirect = link => {
  const route = normalize(link)
  return (
    staticRedirects.has(route) ||
    dynamicRedirects.some(pattern => pattern.test(route))
  )
}

const generatedStaticFiles = new Set(
  dists()
    .map(dist => path.relative(STATIC_DIR, dist))
    .filter(rel => !rel.startsWith('..') && path.extname(rel))
    .map(rel => `/${rel.split(path.sep).join('/')}`)
)

const knownRoutes = new Set([
  ...listFiles(PAGES_DIR, SCRIPT_EXTENSION).map(file =>
    toRoute(PAGES_DIR, file, SCRIPT_EXTENSION)
  ),
  ...listFiles(CONTENT_DIR, MARKDOWN_EXTENSION).map(file =>
    toRoute(CONTENT_DIR, file, MARKDOWN_EXTENSION)
  ),
  ...listFiles(SKILLS_DIR, MARKDOWN_EXTENSION).map(
    file => `/skills/${path.basename(file).replace(MARKDOWN_EXTENSION, '')}`
  ),
  ...Object.keys(SKILL_CATEGORY).map(slug => `/skills/${slug}`),
  ...generatedStaticFiles,
  GATSBY_SITEMAP_INDEX,
  SITEMAP_URLSET,
  LLMS_INDEX
])

const isStaticAsset = route =>
  generatedStaticFiles.has(route) || isStaticFile(route)

const isStaticFile = route => {
  const file = path.join(STATIC_DIR, route)
  const relative = path.relative(STATIC_DIR, file)
  if (relative.startsWith('..') || path.isAbsolute(relative)) return false
  return existsSync(file) && !existsSync(path.join(file, '/'))
}

const resolves = link => {
  const route = normalize(link)
  return (
    knownRoutes.has(route.replace(/\.md$/, '')) ||
    isRedirect(link) ||
    isStaticFile(route)
  )
}

const capturesIn = (source, pattern) =>
  [...source.matchAll(pattern)].flatMap(([, ...groups]) =>
    groups.filter(Boolean)
  )

const withoutComments = source => source.replace(JSX_COMMENT, '')

const withoutCode = source => withoutComments(source.replace(CODE, ''))

const collectLinks = (files, pattern, prepare = source => source) =>
  files.flatMap(file =>
    capturesIn(prepare(readFileSync(file, 'utf8')), pattern).map(link => ({
      file: path.relative(ROOT, file),
      link
    }))
  )

const internalLinks = [
  ...collectLinks(listFiles(CONTENT_DIR, MARKDOWN_EXTENSION), MARKDOWN_LINK),
  ...collectLinks(
    [
      ...listFiles(PAGES_DIR, SCRIPT_EXTENSION),
      ...listFiles(COMPONENTS_DIR, SCRIPT_EXTENSION)
    ],
    JSX_LINK
  )
]

test('scans internal links from markdown content and JSX pages', () => {
  const sources = new Set(internalLinks.map(({ file }) => file.split('/')[1]))
  expect([...sources].sort()).toEqual(['components', 'content', 'pages'])
  expect(internalLinks.length).toBeGreaterThan(1000)
})

const jsxAnchor = ({ name, attributes, children }) => {
  const props = Object.fromEntries(
    attributes.map(attribute => [attribute.name, attribute.value])
  )
  const id = props.id?.value?.match(STRING_LITERAL)?.[1] ?? props.id
  if (DOM_TAG.test(name)) return id
  if (!HEADING_TAG.test(name)) return
  const text = children
    .filter(child => child.type === 'text')
    .map(child => child.value)
    .join('')
    .trim()
  if (id || props.slug?.value === 'false') return id
  return slug(text)
}

const collectAnchors = () => (tree, file) => {
  visit(tree, node => {
    const anchor = node.attributes ? jsxAnchor(node) : node.properties?.id
    if (anchor) file.data.anchors.push(anchor)
  })
}

const mdx = createProcessor({
  ...mdxOptions,
  rehypePlugins: [...mdxOptions.rehypePlugins, collectAnchors]
})

const anchorsIn = source =>
  mdx.processSync({
    value: source.replace(FRONTMATTER, ''),
    data: { anchors: [] }
  }).data.anchors

const resolveImport = (specifier, importer) => {
  if (MARKDOWN_EXTENSION.test(specifier)) {
    return specifier.startsWith('.')
      ? path.resolve(path.dirname(importer), specifier)
      : path.join(SRC_DIR, specifier)
  }
  if (specifier.startsWith(PAGE_COMPONENT)) {
    return [`${specifier}.js`, `${specifier}/index.js`]
      .map(candidate => path.join(SRC_DIR, candidate))
      .find(existsSync)
  }
}

const isRendered = (clause, source) =>
  clause.match(/\w+/g).some(name => new RegExp(`<${name}\\b`).test(source))

const renderedImportsIn = source =>
  [...source.matchAll(IMPORT)]
    .filter(([, clause]) => isRendered(clause, source))
    .map(([, , specifier]) => specifier)

const filesOfPage = file => [
  ...new Set(
    renderedImportsIn(withoutCode(readFileSync(file, 'utf8')))
      .map(specifier => resolveImport(specifier, file))
      .filter(Boolean)
      .reduce((files, imported) => files.concat(filesOfPage(imported)), [file])
  )
]

const anchorsInSection = source => {
  const markup = withoutComments(source)
  return [
    ...new Set([
      ...capturesIn(markup, LITERAL_ID),
      ...capturesIn(markup, REQUEST_CARD_ID).map(id => `${id}-title`)
    ])
  ]
}

const anchorsOfFile = file => {
  const source = readFileSync(file, 'utf8')
  return MARKDOWN_EXTENSION.test(file)
    ? anchorsIn(source)
    : anchorsInSection(source)
}

const contentFiles = new Map(
  listFiles(CONTENT_DIR, MARKDOWN_EXTENSION).map(file => [
    toRoute(CONTENT_DIR, file, MARKDOWN_EXTENSION),
    file
  ])
)

const contentAnchors = new Map()

const anchorsOf = route => {
  if (!contentAnchors.has(route)) {
    const files = filesOfPage(contentFiles.get(route))
    contentAnchors.set(route, files.flatMap(anchorsOfFile))
  }
  return contentAnchors.get(route)
}

const landsOnHeading = link => {
  const [, anchor] = link.match(ANCHOR) ?? []
  const route = normalize(link).replace(/\.md$/, '')
  if (!anchor || !contentFiles.has(route)) return true
  const id = safeDecode(anchor, decodeURIComponent)
  return anchorsOf(route).filter(candidate => candidate === id).length === 1
}

const samePageLinksOf = pages =>
  pages
    .filter(([route]) => !route.startsWith(FRAGMENTS_ROUTE))
    .flatMap(([route, page]) =>
      collectLinks(filesOfPage(page), HASH_LINK, withoutCode).map(
        ({ file, link }) => ({ file, link: `${route}${link}` })
      )
    )

const samePageLinks = samePageLinksOf([...contentFiles])

test('every internal link resolves to a page, static file or redirect', () => {
  const broken = internalLinks.filter(({ link }) => !resolves(link))
  expect(broken).toEqual([])
})

test(
  'every anchor of an internal link names one element of its page',
  { timeout: ANCHOR_PARSE_TIMEOUT },
  () => {
    const lost = [...internalLinks, ...samePageLinks].filter(
      ({ link }) => !landsOnHeading(link)
    )
    expect(lost).toEqual([])
  }
)

test('the anchors of a page are the ids its headings render', () => {
  const source = [
    '---',
    "title: 'Page'",
    '---',
    '## Phone numbers',
    '## Give each user a key <ProBadge />',
    '### [Linked](/pricing) `code` & more',
    '## Phone numbers',
    '<H3>page</H3>',
    "<H2 forwardedAs='h3'>Providers <ProBadge>new</ProBadge></H2>",
    "<H2 id='custom'>Renamed</H2>",
    '<H2 slug={false}>Unlinked</H2>',
    "<div id='tool' />",
    "<H2 id={'quoted'}>Quoted</H2>",
    '<div id={"expression"} />',
    "<div data-id='data' />",
    "<Tool id='prop' />",
    "{/* <div id='comment' /> */}",
    '<div>',
    '## Inside a tag',
    '</div>',
    '```md',
    '## Not a heading',
    '```'
  ].join('\n')

  expect(anchorsIn(source)).toEqual([
    'phone-numbers',
    'give-each-user-a-key',
    'linked-code--more',
    'phone-numbers-1',
    'page',
    'providers',
    'custom',
    'tool',
    'quoted',
    'expression',
    'inside-a-tag'
  ])
})

test(
  'a page has the anchors of the fragments and sections it imports',
  { timeout: ANCHOR_PARSE_TIMEOUT },
  () => {
    expect(anchorsOf('/docs/sdk/methods/extract')).toContain('phone-numbers')
    expect(anchorsOf('/docs/sdk/methods/search')).toContain('page-extras')
    expect(anchorsOf('/dpa')).toContain('request-signed')
    expect(anchorsOf('/dpa')).toContain('request-signed-title')
    expect(
      filesOfPage(
        contentFiles.get('/docs/guides/embed/custom-previews-with-ai')
      )
    ).toContain(path.join(SRC_DIR, 'components/pages/embed/index.js'))
  }
)

test('a link to the same page is checked against that page', () => {
  expect(samePageLinks).toContainEqual({
    file: 'src/content/docs/sdk/methods/extract/index.md',
    link: '/docs/sdk/methods/extract#nested-rules'
  })
})

const writeFixture = files => {
  const dir = mkdtempSync(path.join(tmpdir(), 'internal-links-'))
  for (const [name, lines] of Object.entries(files)) {
    writeFileSync(path.join(dir, name), lines.join('\n'))
  }
  return { dir, fixture: name => path.join(dir, name) }
}

test('a section component renders only its own ids', () => {
  const source =
    "<a data-id='data' id='own' /><b id='own' />{/* <i id='comment' /> */}"
  expect(anchorsInSection(source)).toEqual(['own'])
})

test('same-page links and imports are read outside code', () => {
  const { dir, fixture } = writeFixture({
    'page.md': [
      "import Real from './real.md'",
      "import Again from './real.md'",
      "import Unused from './unused.md'",
      '',
      '<Real />',
      '<Again />',
      '{/* <Unused /> [gone](#commented) */}',
      '',
      '## Café',
      '[a](#a "Title") <a href="#b">b</a> [`code`](#c)',
      '[d]: #d',
      '`[inline](#inline)`',
      '',
      '``[double](#double)`` [f](#f)',
      '',
      '`` a ` b `` [g](#g) and `c`',
      '',
      '`x `` [hidden](#hidden) `',
      '',
      'a stray ` backtick',
      '',
      '[h](#h) and another ` one',
      '',
      '```html',
      "<a href='#fenced'>x</a>",
      "import Sample from './sample.md'",
      '```',
      '  ~~~md',
      '[tilde](#tilde)',
      '  ~~~'
    ],
    'real.md': [
      "import Nested from './nested.md'",
      '',
      '<Nested />',
      '',
      '[e](#e)'
    ],
    'nested.md': [
      '## Nested',
      '<H3>twice</H3>',
      '',
      '## Twice',
      "<div id='a/b' />"
    ],
    'unused.md': ['## Unused']
  })
  const page = fixture('page.md')

  expect(filesOfPage(page)).toEqual(
    ['page.md', 'real.md', 'nested.md'].map(fixture)
  )
  expect(samePageLinksOf([['/page', page]]).map(({ link }) => link)).toEqual([
    '/page#a',
    '/page#b',
    '/page#c',
    '/page#d',
    '/page#f',
    '/page#g',
    '/page#h',
    '/page#e'
  ])
  expect(samePageLinksOf([['/fragments/page', page]])).toEqual([])

  contentFiles.set('/fixture', page)
  expect(landsOnHeading('/fixture#nested')).toBe(true)
  expect(landsOnHeading('/fixture.md#caf%C3%A9')).toBe(true)
  expect(landsOnHeading('/fixture.md#gone')).toBe(false)
  expect(landsOnHeading('/fixture#twice')).toBe(false)
  expect(landsOnHeading('/fixture#unused')).toBe(false)
  expect(landsOnHeading('/fixture#a%2Fb')).toBe(true)
  contentFiles.delete('/fixture')
  rmSync(dir, { recursive: true })
})

test('no internal link points at a redirect instead of its destination', () => {
  const redirected = internalLinks.filter(({ link }) => isRedirect(link))
  expect(redirected).toEqual([])
})

const absoluteLinksIn = source =>
  [...source.matchAll(ABSOLUTE_SITE_LINK)].map(([, suffix = '']) =>
    suffix.startsWith('/') ? suffix : `/${suffix}`
  )

const absoluteSiteLinks = [
  ...listFiles(CONTENT_DIR, MARKDOWN_EXTENSION),
  ...listFiles(PAGES_DIR, SCRIPT_EXTENSION),
  ...listFiles(COMPONENTS_DIR, SCRIPT_EXTENSION)
].flatMap(file =>
  absoluteLinksIn(readFileSync(file, 'utf8')).map(link => ({
    file: path.relative(ROOT, file),
    link
  }))
)

test('internal page links are relative so they route client-side', () => {
  const absolute = absoluteSiteLinks.filter(
    ({ file, link }) =>
      !SAMPLE_OUTPUT_FILES.has(file) && !isStaticAsset(normalize(link))
  )
  expect(absolute).toEqual([])
})

test('absolute site links are found with and without a path', () => {
  expect(
    absoluteLinksIn(
      [
        '[home](https://microlink.io)',
        "<Link href='https://www.microlink.io/' children='x' />",
        '<a href={`https://microlink.io/pricing`}>',
        "href: 'https://microlink.io/blog/x#h'",
        '[f](https://microlink.io#features)',
        '[q](https://microlink.io?ref=blog)',
        '[d](https://dashboard.microlink.io)',
        '[e](https://microlink.io.evil.test/x)',
        '[p](/pricing)'
      ].join('\n')
    )
  ).toEqual(['/', '/', '/pricing', '/blog/x#h', '/#features', '/?ref=blog'])
})

test('a docs href passed as a prop is a link', () => {
  expect([..."docsHref='/docs/a#b'".matchAll(JSX_LINK)][0][1]).toBe('/docs/a#b')
})

test('a linked image keeps the image and the href', () => {
  expect(
    capturesIn('[![](/images/pic.png)](/blog/gone)', MARKDOWN_LINK)
  ).toEqual(['/images/pic.png', '/blog/gone'])
  expect(
    capturesIn('[![](https://cdn.example/pic.png)](/blog/gone)', MARKDOWN_LINK)
  ).toEqual(['/blog/gone'])
  expect(
    capturesIn('[![](/images/pic.png)](https://example.com/x)', MARKDOWN_LINK)
  ).toEqual(['/images/pic.png'])
  expect(
    capturesIn('[![](/images/pic.png)](/blog/gone "Title")', MARKDOWN_LINK)
  ).toEqual(['/images/pic.png', '/blog/gone'])
  expect(
    capturesIn("[![](/images/pic.png)](/blog/gone 'Title')", MARKDOWN_LINK)
  ).toEqual(['/images/pic.png', '/blog/gone'])
})

test('protocol-relative URLs are not site links', () => {
  const linksOf = (pattern, sample) =>
    [...sample.matchAll(pattern)].map(([, ...groups]) => groups.find(Boolean))
  expect(
    linksOf(
      MARKDOWN_LINK,
      [
        '[pkg](//unpkg.com/@microlink/vanilla)',
        '<a href="//cdn.example.com/app.js">',
        '<a href="https://microlink.io/pricing">',
        '[pkg]: //unpkg.com/@microlink/vanilla',
        '[home]: https://microlink.io/pricing'
      ].join('\n')
    )
  ).toEqual(['/pricing', '/pricing'])
  expect(
    linksOf(
      JSX_LINK,
      [
        "href: '//unpkg.com/pkg'",
        "href: '//microlink.io/pricing'",
        "href='/pricing'"
      ].join('\n')
    )
  ).toEqual(['/pricing', '/pricing'])
  expect(
    linksOf(
      JSX_LINK,
      ["docsHref: '/docs/guides/pdf'", "const DOCS_HREF = '/docs/api'"].join(
        '\n'
      )
    )
  ).toEqual(['/docs/guides/pdf', '/docs/api'])
})

test('conditional redirects stay off the unconditional list', () => {
  expect(isUnconditionalRedirect({ source: '/x', has: [{}] })).toBe(false)
  expect(isUnconditionalRedirect({ source: '/x', missing: [{}] })).toBe(false)
  expect(isUnconditionalRedirect({ source: '/x' })).toBe(true)
})

test('static and dynamic redirect sources match before a link is repointed', () => {
  expect(isRedirect('/docs')).toBe(true)
  expect(isRedirect('/oss')).toBe(true)
  expect(isRedirect('/docs/sdk-legacy/parameters/size')).toBe(true)
  expect(isRedirect('/docs/sdk-legacy/a/b')).toBe(true)
  expect(isRedirect('/docs/mql/data/attr')).toBe(true)
  expect(isRedirect('/docs/sdk/parameters/size')).toBe(true)
  expect(isRedirect('/docs/sdk/methods/insights/foo')).toBe(true)
  expect(isRedirect('/docs/sdk/methods/insights/foo/bar')).toBe(false)
  expect(isRedirect('/docs/sdk/methods/insights/foo.md')).toBe(true)
  const dotted = toRedirectPattern('/docs/v1.0/:name')
  expect(dotted.test('/docs/v1.0/intro')).toBe(true)
  expect(dotted.test('/docs/v1X0/intro')).toBe(false)
  expect(isRedirect('/customers/acme')).toBe(true)
  expect(isRedirect('/feature/proxy')).toBe(true)
  expect(isRedirect('/pricing')).toBe(false)
  expect(isRedirect('/docs/sdk/methods/extract')).toBe(false)
})

test('generated routes resolve before their files are fetched', () => {
  expect(resolves('/skills/microlink')).toBe(true)
  expect(resolves('/skills/microlink-api')).toBe(true)
  expect(resolves('/user-agents.json')).toBe(true)
  expect(resolves('/docs')).toBe(true)
  expect(resolves('/oss')).toBe(true)
  expect(resolves('/../data/skills.json')).toBe(false)
  expect(resolves('/data/hero-demo')).toBe(false)
  expect(isStaticFile('/robots.txt')).toBe(true)
  expect(isStaticAsset('/user-agents.json')).toBe(true)
  expect(isStaticAsset('/pricing')).toBe(false)
  expect(isStaticFile('/images')).toBe(false)
  expect(isStaticFile('/../package.json')).toBe(false)
  expect(resolves('/../package.json')).toBe(false)
})

test('dynamic redirect markers are not literal paths', () => {
  expect(DYNAMIC_SEGMENT.test('/files/*')).toBe(true)
  expect(DYNAMIC_SEGMENT.test('/docs/:name')).toBe(true)
  expect(DYNAMIC_SEGMENT.test('/docs/(foo)')).toBe(true)
  expect(DYNAMIC_SEGMENT.test('/docs/[id]')).toBe(true)
  expect(DYNAMIC_SEGMENT.test('/pricing')).toBe(false)
})

test('internal images are scanned', () => {
  expect(
    internalLinks.some(
      ({ file, link }) =>
        file.endsWith('product-brief-1.md') &&
        link === '/images/1*JUalxjsY_tlU2txpxPsM9w-9417ef29.gif'
    )
  ).toBe(true)
})

test('a markdown twin of a page resolves', () => {
  expect(resolves('/pricing.md')).toBe(true)
})

test('malformed percent-encoding does not throw', () => {
  expect(() => resolves('/%')).not.toThrow()
  expect(resolves('/%')).toBe(false)
})
