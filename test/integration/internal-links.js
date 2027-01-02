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
import { draftPosts } from '../../src/build/draft-posts'
import { SKILL_CATEGORY } from '../../src/components/pages/skills/taxonomy'
import mdxOptions from '../../src/plugins/mdx-options'
import { FRONTMATTER, loadGatsbyMdxCompiler } from '../utils/gatsby-mdx'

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
const HEADING_TAG = /^H[1-6]$/
const DOM_TAG = /^[a-z]/
const LITERAL_ID = /(?<![\w-])id=["']([^"']+)["']/g
const IMPORT = /^import\s+([^'"]*?)\s+from\s+['"]([^'"]+)['"]/gm
const REEXPORT =
  /^export\s+(\*(?:\s+as\s+\w+)?|\{[^}]*\})\s+from\s+['"]([^'"]+)['"]/gm
const LOCAL_EXPORT =
  /^export\s+(?:default\s+(\w+)\s*;?\s*$|(\{[^}]*\})(?!\s*from\b))/gm
const EVERY_EXPORT = '*'
const DEFAULT_EXPORT = 'default'
const EXPRESSION_NODE = /(?:Expression|mdxjsEsm)$/
const STRING_LITERAL = /^\s*["'](.*)["']\s*$/
const JSX_COMMENT = /\{\s*\/\*[\s\S]*?\*\/\s*\}/g
const BLOCK_COMMENT = /\/\*[\s\S]*?\*\//g
const JSX_NAME = /<([A-Z]\w*)/g
const PREFIX_ID_PROP = /<Diagram\b[^<>]*?\sid=["'][^"']+["']/g
const PAGE_COMPONENT = 'components/pages/'
const REQUEST_CARD_ID = /<RequestCard\s+id=["']([^"']+)["']/g
const FRAGMENTS_ROUTE = '/fragments/'
const HASH_PROP = /\b(?:href|docsHref)=\{?\s*["'](#[^"']+)["']/g
const PAGE_PROP = new RegExp(
  String.raw`\b(?:href|docsHref)=\{?\s*["']${SITE_ORIGIN}(\/(?!\/)[^"']*)["']`,
  'g'
)
const HASH_URL = /^(#.+)$/
const PAGE_URL = new RegExp(String.raw`^${SITE_ORIGIN}(\/(?!\/).*)$`)
const LINK_PROP = /^(?:href|docsHref)$/
const LINK_NODE = /^(?:link|definition)$/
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

const drafts = new Set(draftPosts())

const knownRoutes = new Set([
  ...listFiles(PAGES_DIR, SCRIPT_EXTENSION).map(file =>
    toRoute(PAGES_DIR, file, SCRIPT_EXTENSION)
  ),
  ...listFiles(CONTENT_DIR, MARKDOWN_EXTENSION)
    .filter(file => !drafts.has(file))
    .map(file => toRoute(CONTENT_DIR, file, MARKDOWN_EXTENSION)),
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

const collectLinks = (files, pattern) =>
  files.flatMap(file =>
    capturesIn(readFileSync(file, 'utf8'), pattern).map(link => ({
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

test('a draft post is not a route a link can point to', () => {
  for (const draft of drafts) {
    expect(
      knownRoutes.has(toRoute(CONTENT_DIR, draft, MARKDOWN_EXTENSION))
    ).toBe(false)
  }
})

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

const bindingsIn = clause => {
  const [, named = ''] = clause.match(/\{([^}]*)\}/) ?? []
  const [standalone] = clause.replace(/\{[^}]*\}/, '').match(/[\w*]+/) ?? []
  const bindings = named
    .split(',')
    .map(binding => binding.trim().split(/\s+as\s+/))
    .filter(([name]) => name)
    .map(([name, local = name]) => ({ name, local }))
  if (!standalone) return bindings
  if (standalone !== EVERY_EXPORT) {
    return [{ name: DEFAULT_EXPORT, local: standalone }, ...bindings]
  }
  const [, local] = clause.match(/\*\s+as\s+(\w+)/) ?? []
  return [{ name: EVERY_EXPORT, local }, ...bindings]
}

const renderedImports = (source, rendered) =>
  [...source.matchAll(IMPORT)]
    .map(([, clause, specifier]) => ({
      specifier,
      names: bindingsIn(clause)
        .filter(({ local }) => rendered.has(local))
        .map(({ name }) => name)
    }))
    .filter(({ names }) => names.length > 0)

const exportedAs = (bindings, wanted) =>
  bindings
    .filter(
      ({ local }) => wanted.includes(local) || wanted.includes(EVERY_EXPORT)
    )
    .map(({ name }) => name)

const passedOn = (source, wanted) =>
  [...source.matchAll(LOCAL_EXPORT)].flatMap(([, standalone, clause]) =>
    exportedAs(
      standalone
        ? [{ name: standalone, local: DEFAULT_EXPORT }]
        : bindingsIn(clause),
      wanted
    )
  )

const reexports = (source, wanted) =>
  [...source.matchAll(REEXPORT)]
    .map(([, clause, specifier]) => ({
      specifier,
      names:
        clause === EVERY_EXPORT
          ? wanted.filter(name => name !== DEFAULT_EXPORT)
          : exportedAs(bindingsIn(clause), wanted)
    }))
    .filter(({ names }) => names.length > 0)

const expressionsOf = node =>
  [node, ...(node.attributes ?? []).map(({ value }) => value)]
    .filter(candidate => EXPRESSION_NODE.test(candidate?.type))
    .map(({ value }) => value.replace(BLOCK_COMMENT, ''))

const linksOfNode = node => [
  ...(LINK_NODE.test(node.type) ? [node.url] : []),
  ...(node.attributes ?? [])
    .filter(({ name }) => LINK_PROP.test(name))
    .map(({ value }) => value?.value?.match(STRING_LITERAL)?.[1] ?? value)
]

const matching = (links, pattern) =>
  links
    .filter(link => typeof link === 'string')
    .map(link => link.match(pattern)?.[1])
    .filter(Boolean)

const collectReferences = () => (tree, file) => {
  const { links, pageLinks, esm, rendered } = file.data
  visit(tree, node => {
    if (node.type === 'mdxjsEsm') esm.push(node.value)
    if (node.name) rendered.add(node.name.split('.')[0])
    const nodeLinks = linksOfNode(node)
    links.push(...matching(nodeLinks, HASH_URL))
    pageLinks.push(...matching(nodeLinks, PAGE_URL))
    for (const expression of expressionsOf(node)) {
      links.push(...capturesIn(expression, HASH_PROP))
      pageLinks.push(...capturesIn(expression, PAGE_PROP))
      capturesIn(expression, JSX_NAME).forEach(name => rendered.add(name))
    }
  })
}

const { createProcessor } = await loadGatsbyMdxCompiler()

const mdx = createProcessor({
  ...mdxOptions,
  remarkPlugins: [...mdxOptions.remarkPlugins, collectReferences],
  rehypePlugins: [...mdxOptions.rehypePlugins, collectAnchors]
})

const readMarkdown = source => {
  const { anchors, links, pageLinks, esm, rendered } = mdx.processSync({
    value: source.replace(FRONTMATTER, ''),
    data: {
      anchors: [],
      links: [],
      pageLinks: [],
      esm: [],
      rendered: new Set()
    }
  }).data
  return {
    anchors,
    links,
    pageLinks,
    importsOf: () => renderedImports(esm.join('\n'), rendered)
  }
}

const readSection = source => {
  const markup = withoutComments(source)
  const rendered = new Set(capturesIn(markup, JSX_NAME))
  return {
    anchors: [
      ...new Set([
        ...capturesIn(markup.replace(PREFIX_ID_PROP, ''), LITERAL_ID),
        ...capturesIn(markup, REQUEST_CARD_ID).map(id => `${id}-title`)
      ])
    ],
    links: capturesIn(markup, HASH_PROP),
    importsOf: wanted => [
      ...renderedImports(
        source,
        new Set([...rendered, ...passedOn(source, wanted)])
      ),
      ...reexports(source, wanted)
    ]
  }
}

const parsedFiles = new Map()

const parse = file => {
  if (!parsedFiles.has(file)) {
    const read = MARKDOWN_EXTENSION.test(file) ? readMarkdown : readSection
    parsedFiles.set(file, read(readFileSync(file, 'utf8')))
  }
  return parsedFiles.get(file)
}

const resolveImport = (specifier, importer) => {
  const isRelative = specifier.startsWith('.')
  const isFollowed =
    isRelative ||
    MARKDOWN_EXTENSION.test(specifier) ||
    specifier.startsWith(PAGE_COMPONENT)
  if (!isFollowed) return
  const target = isRelative
    ? path.resolve(path.dirname(importer), specifier)
    : path.join(SRC_DIR, specifier)
  if (MARKDOWN_EXTENSION.test(target) || SCRIPT_EXTENSION.test(target)) {
    return target
  }
  return [`${target}.js`, path.join(target, 'index.js')].find(existsSync)
}

const filesOfPage = page => {
  const visited = new Set()
  const files = new Set()
  const walk = (file, wanted) => {
    const visit = [file, ...wanted].join('\n')
    if (visited.has(visit)) return
    visited.add(visit)
    files.add(file)
    for (const { specifier, names } of parse(file).importsOf(wanted)) {
      const imported = resolveImport(specifier, file)
      if (imported) walk(imported, names)
    }
  }
  walk(page, [DEFAULT_EXPORT])
  return [...files]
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
    contentAnchors.set(
      route,
      files.flatMap(file => parse(file).anchors)
    )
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
      filesOfPage(page).flatMap(file =>
        parse(file).links.map(link => ({
          file: path.relative(ROOT, file),
          link: `${route}${link}`
        }))
      )
    )

const samePageLinks = samePageLinksOf([...contentFiles])

const linksToPages = rawLinks => [
  ...rawLinks.filter(({ file }) => SCRIPT_EXTENSION.test(file)),
  ...[...contentFiles.values()].flatMap(file =>
    parse(file).pageLinks.map(link => ({
      file: path.relative(ROOT, file),
      link
    }))
  )
]

const lostAnchors = rawLinks =>
  [...linksToPages(rawLinks), ...samePageLinks].filter(
    ({ link }) => !landsOnHeading(link)
  )

const withContentLinks = rawLinks => [...rawLinks, ...linksToPages([])]

const deadRoutes = rawLinks =>
  withContentLinks(rawLinks).filter(({ link }) => !resolves(link))

const redirectedLinks = rawLinks =>
  withContentLinks(rawLinks).filter(({ link }) => isRedirect(link))

test('every internal link resolves to a page, static file or redirect', () => {
  expect(deadRoutes(internalLinks)).toEqual([])
})

test(
  'every anchor of an internal link names one element of its page',
  { timeout: ANCHOR_PARSE_TIMEOUT },
  () => {
    expect(lostAnchors(internalLinks)).toEqual([])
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

  expect(readMarkdown(source).anchors).toEqual([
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
  expect(readSection(source).anchors).toEqual(['own'])
  const diagrams = [
    "<Diagram id='first' title='x' />",
    "<Diagram\\n  viewBox='0 0 1 1'\\n  id='later'\\n>",
    "<g id='shape' />",
    '</Diagram>'
  ].join('\\n')
  expect(readSection(diagrams).anchors).toEqual(['shape'])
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
      '',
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

test('a fence closes only on a bare marker and an escaped backtick opens nothing', () => {
  const { links } = readMarkdown(
    [
      '````md',
      '```js',
      '[sample](#sample)',
      '````js',
      '[inner](#inner)',
      '````',
      '',
      '[after](#after)',
      '',
      '\\` text [escaped](#escaped) \\`',
      '',
      '\\\\`[code](#code)`',
      '',
      '`[span](#span)\\` [closed](#closed)'
    ].join('\n')
  )
  expect(links).toEqual(['#after', '#escaped', '#closed'])
})

test('links in props and expressions are same-page links', () => {
  const { links } = readMarkdown(
    [
      "<Card docsHref='#docs' />",
      '',
      "<Card docsHref={'#quoted'} />",
      '',
      "{open && <a href='#expression'>x</a>}",
      '',
      "{/* <a href='#comment'>x</a> */}"
    ].join('\n')
  )
  expect(links).toEqual(['#docs', '#quoted', '#expression'])
  expect(
    readSection("<Card docsHref='#section' /><a href={ '#spaced' } />").links
  ).toEqual(['#section', '#spaced'])
})

test('links to other pages are read outside code', () => {
  const { pageLinks } = readMarkdown(
    [
      '[a](/a#b "Title") and <a href="https://microlink.io/c#d">c</a>',
      '',
      '[e]: /e#f',
      '',
      '<Card href={url} />',
      '',
      "<Card docsHref='/g#h' />",
      '',
      "<Card href={'/i#j'} />",
      '',
      "{open && <Card docsHref={ '/k#l' } />}",
      '',
      '`[inline](/inline#code)` [out](https://example.com/x#y) [p](//cdn.test/z)',
      '',
      '```md',
      '[sample](/sample#code)',
      '```'
    ].join('\n')
  )
  expect(pageLinks).toEqual(['/a#b', '/c#d', '/e#f', '/g#h', '/i#j', '/k#l'])
})

test(
  'a lost anchor is read from the parsed content, not from code samples',
  { timeout: ANCHOR_PARSE_TIMEOUT },
  () => {
    const { dir, fixture } = writeFixture({
      'page.md': [
        '## Real',
        '[ok](/lost-anchors#real) [lost](/lost-anchors#lost)',
        "<Card href={'/lost-anchors#prop'} />",
        '`[sample](/lost-anchors#sample)`'
      ]
    })
    contentFiles.set('/lost-anchors', fixture('page.md'))

    const rawLinks = [
      { file: 'component.js', link: '/lost-anchors#script' },
      { file: 'page.md', link: '/lost-anchors#raw' }
    ]

    expect(lostAnchors(rawLinks).map(({ link }) => link)).toEqual([
      '/lost-anchors#script',
      '/lost-anchors#lost',
      '/lost-anchors#prop'
    ])
    contentFiles.delete('/lost-anchors')
    rmSync(dir, { recursive: true })
  }
)

test('a dead route in a prop of the content is found next to the raw links', () => {
  const { dir, fixture } = writeFixture({
    'page.md': [
      "<Card docsHref='/docs/unknown' />",
      '',
      "<Card href={'/docs/gone'} />",
      '',
      "<Card docsHref='/pricing' />"
    ]
  })
  contentFiles.set('/dead-routes', fixture('page.md'))

  expect(
    deadRoutes([
      { file: 'page.js', link: '/docs/raw' },
      { file: 'page.js', link: '/pricing' }
    ]).map(({ link }) => link)
  ).toEqual(['/docs/raw', '/docs/unknown', '/docs/gone'])
  contentFiles.delete('/dead-routes')
  rmSync(dir, { recursive: true })
})

test('a redirect in a prop of the content is found next to the raw links', () => {
  const [redirect] = staticRedirects
  const { dir, fixture } = writeFixture({
    'page.md': [`<Card docsHref='${redirect}' />`]
  })
  contentFiles.set('/redirects', fixture('page.md'))

  expect(
    redirectedLinks([{ file: 'page.js', link: '/pricing' }]).map(
      ({ link }) => link
    )
  ).toEqual([redirect])
  contentFiles.delete('/redirects')
  rmSync(dir, { recursive: true })
})

test('a section brings the files it renders through relative imports', () => {
  const { dir, fixture } = writeFixture({
    'page.md': ["import { Hero } from './sections'", '', '<Hero />'],
    'sections.js': [
      "export { Banner as Hero } from './banner'",
      "export { Unused } from './unused'"
    ],
    'banner.js': [
      "import { Title, unusedHelper } from './title'",
      "import { Skipped } from './unused'",
      'export const Banner = () => <Title />'
    ],
    'title.js': [
      "import { Banner } from './banner'",
      "export const Title = () => <h2 id='title'><a href='#gone' /></h2>",
      'export const Loop = () => <Banner />'
    ],
    'unused.js': ["export const Unused = () => <i id='unused' />"]
  })
  const page = fixture('page.md')

  expect(filesOfPage(page)).toEqual(
    ['page.md', 'sections.js', 'banner.js', 'title.js'].map(fixture)
  )
  expect(samePageLinksOf([['/page', page]]).map(({ link }) => link)).toEqual([
    '/page#gone'
  ])
  contentFiles.set('/sections', page)
  expect(landsOnHeading('/sections#title')).toBe(true)
  expect(landsOnHeading('/sections#gone')).toBe(false)
  expect(landsOnHeading('/sections#unused')).toBe(false)
  contentFiles.delete('/sections')
  rmSync(dir, { recursive: true })
})

test('a component rendered by an export of the page brings its file', () => {
  const { dir, fixture } = writeFixture({
    'page.md': [
      "import Real from './real.md'",
      '',
      'export const Demo = () => <Real />',
      "export const Jump = () => <a href='#real'>Real</a>",
      '',
      '<Demo />'
    ],
    'real.md': ['## Real']
  })
  const page = fixture('page.md')

  expect(filesOfPage(page)).toEqual(['page.md', 'real.md'].map(fixture))
  expect(samePageLinksOf([['/page', page]]).map(({ link }) => link)).toEqual([
    '/page#real'
  ])
  rmSync(dir, { recursive: true })
})

test('a section that passes an import on brings its file', () => {
  const { dir, fixture } = writeFixture({
    'page.md': [
      "import { Named, Default, Space, Theirs } from './barrel'",
      '',
      '<Named />',
      '<Default />',
      '<Space.Item />',
      '<Theirs />'
    ],
    'barrel.js': [
      "import Card from './named'",
      "import Skipped from './skipped'",
      "import Theirs from './skipped'",
      "export { Theirs } from './theirs'",
      "export * as Space from './space'",
      "export { default as Default } from './default'",
      'export { Card as Named, Skipped }'
    ],
    'default.js': [
      "import Target from './target'",
      'export { Unused } from "./skipped"',
      'export default Target'
    ],
    'named.js': ["export default () => <i id='named' />"],
    'target.js': ["export default () => <i id='target' />"],
    'space.js': ["export const Item = () => <i id='space' />"],
    'theirs.js': ["export const Theirs = () => <i id='theirs' />"],
    'skipped.js': ["export default () => <i id='skipped' />"]
  })

  expect(filesOfPage(fixture('page.md'))).toEqual(
    [
      'page.md',
      'barrel.js',
      'named.js',
      'theirs.js',
      'space.js',
      'default.js',
      'target.js'
    ].map(fixture)
  )
  rmSync(dir, { recursive: true })
})

test('a namespace or a starred name is found through a section', () => {
  const { dir, fixture } = writeFixture({
    'page.md': [
      "import * as Space from './space'",
      "import { Starred } from './star'",
      '',
      '<Space.Item />',
      '<Starred />'
    ],
    'space.js': ["export { Thing as Item } from './thing'"],
    'star.js': ["export * from './starred'"],
    'thing.js': ["export const Thing = () => <i id='thing' />"],
    'starred.js': ["export const Starred = () => <i id='starred' />"]
  })

  expect(filesOfPage(fixture('page.md'))).toEqual(
    ['page.md', 'space.js', 'thing.js', 'star.js', 'starred.js'].map(fixture)
  )
  rmSync(dir, { recursive: true })
})

test('a star export does not pass a default export on', () => {
  const { dir, fixture } = writeFixture({
    'page.md': ["import Hero from './barrel'", '', '<Hero />'],
    'barrel.js': [
      "export { default } from './hero'",
      "export * from './helpers'"
    ],
    'hero.js': ['export default () => <i />'],
    'helpers.js': ["export const Helper = () => <i id='helper' />"]
  })

  expect(filesOfPage(fixture('page.md'))).toEqual(
    ['page.md', 'barrel.js', 'hero.js'].map(fixture)
  )
  rmSync(dir, { recursive: true })
})

test('no internal link points at a redirect instead of its destination', () => {
  expect(redirectedLinks(internalLinks)).toEqual([])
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
