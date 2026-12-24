import path from 'node:path'
import fs from 'node:fs'
import { createRequire } from 'node:module'
import { EventEmitter } from 'node:events'
import vm from 'node:vm'
import { afterEach, describe, expect, test, vi } from 'vitest'

const require = createRequire(import.meta.url)

const gatsbyDir = path.dirname(require.resolve('gatsby/package.json'))
const { builtinPlugins } = require(path.join(
  gatsbyDir,
  'dist/utils/webpack-plugins'
))
const {
  createPages,
  onCreateNode,
  onCreatePage,
  onCreateWebpackConfig
} = require(path.join(process.cwd(), 'gatsby-node'))
const { addPageDates } = require(path.join(
  process.cwd(),
  'src/helpers/git/date.js'
))

const BASE_CONFIG = {
  devtool: 'cheap-module-source-map',
  plugins: [],
  cache: { type: 'filesystem', name: 'stage' }
}

const runStage = stage => {
  const added = []
  let replaced = null
  onCreateWebpackConfig({
    stage,
    plugins: builtinPlugins,
    getConfig: () => structuredClone(BASE_CONFIG),
    actions: {
      setWebpackConfig: config => added.push(config),
      replaceWebpackConfig: config => {
        replaced = config
      }
    }
  })
  const plugins = added.flatMap(config => config.plugins || [])
  return { plugins, replaced }
}

const resolveRequest = (plugins, request) => {
  const resource = { request }
  for (const plugin of plugins) {
    if (!plugin.resourceRegExp.test(resource.request)) continue
    plugin.newResource(resource)
  }
  return resource.request
}

const PAGE_SOURCE = /\.(js|jsx|mdx?)$/

const isPageSource = file => PAGE_SOURCE.test(file)

const PAGE_SOURCES = ['src/pages', 'src/templates'].flatMap(dir =>
  fs
    .readdirSync(path.join(process.cwd(), dir), { recursive: true })
    .filter(isPageSource)
    .map(file => path.join(dir, file))
)

const SERVER_RENDERED_APIS = ['getServerData', 'config']

const exportedSpecifier = specifier => {
  const parts = specifier.trim().split(/\s+as\s+/)
  return parts[parts.length - 1].trim()
}

const exportsServerRenderedApi = source => {
  const declaration =
    /export\s+(?:(?:const|let|var)\s+|async\s+function\*\s*|function\*\s*|async\s+function\s+|function\s+)([A-Za-z_$][\w$]*)/g
  for (const match of source.matchAll(declaration)) {
    if (SERVER_RENDERED_APIS.includes(match[1])) return true
  }
  const specifierExport = /export\s*\{([^}]*)\}/g
  for (const match of source.matchAll(specifierExport)) {
    for (const specifier of match[1].split(',')) {
      if (SERVER_RENDERED_APIS.includes(exportedSpecifier(specifier))) {
        return true
      }
    }
  }
  return false
}

const gatsbyServerApis = () => {
  const pageMode = fs.readFileSync(
    path.join(gatsbyDir, 'dist/utils/page-mode.js'),
    'utf8'
  )
  const parser = fs.readFileSync(
    path.join(gatsbyDir, 'dist/query/file-parser.js'),
    'utf8'
  )
  const fields = [
    ...new Set(
      [...pageMode.matchAll(/component\.(\w+)/g)].map(match => match[1])
    )
  ]
  return fields.flatMap(field => {
    const found = parser.match(
      new RegExp(`${field}: findApiExport\\(ast, \`([^\`]+)\`\\)`)
    )
    return found ? [found[1]] : []
  })
}

const serverRenderedSources = api => [
  `export const ${api} = () => {}`,
  `export let ${api} = () => {}`,
  `export var ${api} = () => {}`,
  `export function ${api}() {}`,
  `export async function ${api}() {}`,
  `export function* ${api}() {}`,
  `export function*${api}() {}`,
  `export async function* ${api}() {}`,
  `export async function*${api}() {}`,
  `export { ${api} }`,
  `export {${api}}`,
  `export { ${api} } from "./mod"`,
  `export { local as ${api} }`,
  `export { local as ${api} } from "./mod"`,
  `export {\n  other,\n  ${api}\n}`
]

afterEach(() => vi.unstubAllEnvs())

describe('dev HTML shell compiles without page components', () => {
  test('develop-html resolves the page registry to an empty module', async () => {
    const { plugins } = runStage('develop-html')
    const request = resolveRequest(plugins, '$virtual/async-requires')
    expect(request).not.toBe('$virtual/async-requires')
    const { default: registry } = await import(request)
    expect(registry).toEqual({ components: {}, head: {} })
  })

  test('no page needs server rendering in develop', () => {
    const serverRendered = PAGE_SOURCES.filter(file =>
      exportsServerRenderedApi(
        fs.readFileSync(path.join(process.cwd(), file), 'utf8')
      )
    )
    expect(PAGE_SOURCES.length).toBeGreaterThan(0)
    expect(serverRendered).toEqual([])
  })

  test('page scan keeps every source extension it names', () => {
    for (const file of ['page.js', 'page.jsx', 'page.md', 'page.mdx']) {
      expect(isPageSource(file), file).toBe(true)
    }
    expect(isPageSource('page.js.bak')).toBe(false)
  })

  test('server-render scan matches every export Gatsby reads', () => {
    const apis = gatsbyServerApis()
    expect(apis.length).toBeGreaterThan(0)
    for (const api of apis) {
      for (const source of serverRenderedSources(api)) {
        expect(exportsServerRenderedApi(source), source).toBe(true)
      }
      for (const source of [
        `export { ${api} as helper }`,
        `export const ${api}Helper = 1`,
        `function ${api}() {}`,
        `export default function ${api}() {}`
      ]) {
        expect(exportsServerRenderedApi(source), source).toBe(false)
      }
    }
  })

  test('other requests in develop-html are left alone', () => {
    const { plugins } = runStage('develop-html')
    for (const request of ['./api-runner-ssr', '$virtual/async-requires-x']) {
      expect(resolveRequest(plugins, request)).toBe(request)
    }
  })

  test('DEV_SSR keeps real page components for server rendering', () => {
    vi.stubEnv('GATSBY_EXPERIMENTAL_DEV_SSR', 'true')
    const { plugins } = runStage('develop-html')
    expect(resolveRequest(plugins, '$virtual/async-requires')).toBe(
      '$virtual/async-requires'
    )
  })

  test('the browser bundle keeps real page components', () => {
    const { plugins } = runStage('develop')
    expect(resolveRequest(plugins, '$virtual/async-requires')).toBe(
      '$virtual/async-requires'
    )
  })

  test.each(['build-javascript', 'build-html'])(
    '%s keeps real page components',
    stage => {
      const { plugins } = runStage(stage)
      expect(resolveRequest(plugins, '$virtual/async-requires')).toBe(
        '$virtual/async-requires'
      )
    }
  )
})

describe('dev webpack cache stays in memory', () => {
  test.each(['develop', 'develop-html'])('%s never persists to disk', stage => {
    expect(runStage(stage).replaced.cache).toEqual({ type: 'memory' })
  })

  test.each(['build-javascript', 'build-html'])(
    '%s keeps the persistent cache',
    stage => {
      expect(runStage(stage).replaced.cache).toEqual(BASE_CONFIG.cache)
    }
  )
})

describe('source maps', () => {
  test.each(['build-javascript', 'build-html'])('%s drops them', stage => {
    expect(runStage(stage).replaced.devtool).toBe(false)
  })

  test.each(['develop', 'develop-html'])('%s keeps them cheap', stage => {
    expect(runStage(stage).replaced.devtool).toBe('eval')
  })
})

describe('mdx pages are dated from frontmatter.modified before git', () => {
  const node = {
    id: 'mdx',
    parent: 'file',
    internal: {
      type: 'Mdx',
      contentFilePath: path.join(process.cwd(), 'src/content/untracked.md')
    },
    fields: { slug: '/blog/dated/' },
    frontmatter: { modified: '2020-05-04' }
  }

  test('on the node field', async () => {
    const fields = {}
    await onCreateNode({
      node,
      getNode: () => ({ sourceInstanceName: 'skills-content', name: 'dated' }),
      actions: {
        createNodeField: ({ name, value }) => {
          fields[name] = value
        }
      }
    })
    expect(fields).toEqual({
      slug: '/skills/dated/',
      lastmod: '2020-05-04T00:00:00.000Z'
    })
  })

  test('on the page context', async () => {
    const pages = []
    await createPages({
      graphql: async () => ({
        data: {
          allMdx: {
            edges: [
              { node: { ...node, parent: { sourceInstanceName: 'content' } } }
            ]
          }
        }
      }),
      actions: { createPage: page => pages.push(page) }
    })
    expect(pages.map(({ path }) => path)).toEqual(['/blog/dated'])
    expect(pages[0].context).toMatchObject({
      lastEdited: '2020-05-04T00:00:00.000Z',
      isBlogPage: true,
      isDocPage: false,
      isSkillPage: false,
      slug: '/blog/dated/'
    })
    expect(pages[0].component).toContain(
      'templates/index.js?__contentFilePath=' + node.internal.contentFilePath
    )
  })
})

describe('embed provider pages', () => {
  const pagesIn = (environment, pagePath) => {
    vi.stubEnv('NODE_ENV', environment)
    const pages = new Set([pagePath])
    onCreatePage({
      page: { path: pagePath },
      actions: {
        deletePage: page => pages.delete(page.path),
        createPage: page => pages.add(page.path)
      }
    })
    vi.unstubAllEnvs()
    return [...pages]
  }

  const developPages = pagePath => pagesIn('development', pagePath)

  test('all ship in production', () => {
    const pagePath = '/tools/embed-url/23hq/'
    expect(pagesIn('production', pagePath)).toEqual([pagePath])
  })

  test.each(['youtube', 'youtube-shorts', 'twitter-or-x', 'tiktok'])(
    'keeps the hand-written %s page',
    slug => {
      const pagePath = `/tools/embed-url/${slug}/`
      expect(developPages(pagePath)).toEqual([pagePath])
    }
  )

  test('drops a templated provider page', () => {
    expect(developPages('/tools/embed-url/23hq/')).toEqual([])
  })

  test.each(['/tools/embed-url/', '/pricing/'])('keeps %s', pagePath => {
    expect(developPages(pagePath)).toEqual([pagePath])
  })
})

describe('the date of a file node', () => {
  const [[stampedFile, stamp]] = Object.entries(
    require(path.join(process.cwd(), 'data/git-timestamps-modified.json'))
  )

  const lastmodOf = async (file, mtime) => {
    const createNodeField = vi.fn()
    await onCreateNode({
      node: {
        internal: { type: 'File' },
        absolutePath: path.join(process.cwd(), file),
        mtime
      },
      actions: { createNodeField }
    })
    return createNodeField.mock.calls.map(([{ name, value }]) => [name, value])
  }

  test('is its git stamp', async () => {
    expect(await lastmodOf(stampedFile, 'mtime')).toEqual([['lastmod', stamp]])
  })

  test('is its mtime without a stamp', async () => {
    expect(await lastmodOf('src/untracked.js', 'mtime')).toEqual([
      ['lastmod', 'mtime']
    ])
  })

  test('is left unset without a stamp or an mtime', async () => {
    expect(await lastmodOf('src/untracked.js')).toEqual([])
  })
})

describe('pages Gatsby creates from src/pages', () => {
  const gatsbyWithStatusPageCopies = () => {
    const pages = new Map()
    const emitter = new EventEmitter()
    const actions = {
      createPage: page => ({ type: 'CREATE_PAGE', payload: page }),
      deletePage: page => ({ type: 'DELETE_PAGE', payload: page })
    }
    const dispatch = action => {
      const { path: pagePath } = action.payload
      if (action.type === 'CREATE_PAGE') pages.set(pagePath, action.payload)
      else pages.delete(pagePath)
      emitter.emit(action.type, action)
    }
    const plugin = fs.readFileSync(
      path.join(gatsbyDir, 'dist/internal-plugins/prod-404-500/gatsby-node.js'),
      'utf8'
    )
    const gatsbyRequire = createRequire(
      path.join(fs.realpathSync(gatsbyDir), 'package.json')
    )
    vm.compileFunction(plugin, ['exports', 'require'])({}, request => {
      if (request === '../../redux') return { emitter, store: { dispatch } }
      if (request === '../../redux/actions') return { actions }
      return gatsbyRequire(request)
    })

    return {
      pages,
      actions: {
        createPage: page => dispatch(actions.createPage(page)),
        deletePage: page => dispatch(actions.deletePage(page))
      }
    }
  }

  const pagesAfter = (page, hook = onCreatePage) => {
    const gatsby = gatsbyWithStatusPageCopies()
    gatsby.actions.createPage(page)
    hook({ page, actions: gatsby.actions })
    return gatsby.pages
  }

  const DATES = {
    publishedDate: expect.stringMatching(/Z$/),
    modifiedDate: expect.stringMatching(/Z$/)
  }

  test('get their own dates next to the context they had', () => {
    const page = { path: '/pricing', component: 'c', context: { id: 1 } }

    expect(pagesAfter(page).get('/pricing')).toEqual({
      ...page,
      context: { id: 1, dates: DATES }
    })
  })

  test('stay as they are without a stamped file', () => {
    const page = { path: '/dev-404-page', component: 'c', context: {} }
    expect(pagesAfter(page).get('/dev-404-page')).toBe(page)
  })

  test.each(['/404', '/404/'])(
    'the 404.html served for any unknown URL has no dates, from %s',
    pagePath => {
      const pages = pagesAfter({ path: pagePath, component: 'c', context: {} })

      expect(pages.get(pagePath).context).toEqual({ dates: DATES })
      expect(pages.get('/404.html').context).toEqual({})
    }
  )

  test.each(['/500', '/500/'])(
    'the 500.html served for any failing URL has no dates, from %s',
    pagePath => {
      const dates = { modifiedDate: '2026-03-04T00:00:00.000Z' }
      const pages = pagesAfter(
        { path: pagePath, component: 'c', context: {} },
        options => addPageDates({ ...options, datesOf: () => dates })
      )

      expect(pages.get(pagePath).context).toEqual({ dates })
      expect(pages.get('/500.html').context).toEqual({})
    }
  )
})
