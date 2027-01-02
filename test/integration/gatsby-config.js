import fs from 'node:fs'
import path from 'node:path'
import { compileFunction } from 'node:vm'
import { createRequire } from 'node:module'
import { afterEach, describe, expect, test, vi } from 'vitest'

const require = createRequire(import.meta.url)
const { draftPosts } = require('../../src/build/draft-posts')
const ROOT = process.cwd()
const DATA = path.join(ROOT, 'data')

const resolveFrom = (fromFile, id) => createRequire(fromFile).resolve(id)

const pluginEntry = require.resolve('gatsby-source-filesystem/gatsby-node.js')
const chokidarEntry = resolveFrom(pluginEntry, 'chokidar')
const anymatchModule = require(resolveFrom(chokidarEntry, 'anymatch'))
const anymatch = anymatchModule.default || anymatchModule
const { ANYMATCH_OPTS } = require(resolveFrom(
  pluginEntry,
  'chokidar/lib/constants'
))

const CONFIG = path.join(ROOT, 'gatsby-config.js')

const filesystemSourcesAt = (root, { drafts } = {}) => {
  const module = { exports: {} }
  const requireFromConfig = createRequire(CONFIG)
  const requireWithDrafts = id =>
    drafts && id === './src/build/draft-posts'
      ? { draftPosts: () => drafts }
      : requireFromConfig(id)
  compileFunction(fs.readFileSync(CONFIG, 'utf8'), [
    'require',
    'module',
    '__dirname'
  ])(requireWithDrafts, module, root)
  return module.exports.plugins.filter(
    plugin => plugin && plugin.resolve === 'gatsby-source-filesystem'
  )
}

const filesystemSources = filesystemSourcesAt(ROOT)

const sourcesFor = (file, sources = filesystemSources) =>
  sources.filter(({ options }) => file.startsWith(options.path + path.sep))

const sourcing = (file, sources) =>
  sourcesFor(file, sources).filter(
    ({ options }) => !anymatch(options.ignore || [], file, ANYMATCH_OPTS)
  )

const isSourced = (file, sources) => sourcing(file, sources).length > 0

describe('gatsby-config filesystem sources', () => {
  test('the skills repo clone is never sourced, so its markdown is not compiled as MDX', () => {
    const evalMock = path.join(
      DATA,
      'skills-repo/plugins/evals/microlink/link-preview-uses-mcp/mocks/microlink/microlink_metadata.md'
    )
    expect(sourcesFor(evalMock).length).toBeGreaterThan(0)
    expect(isSourced(evalMock)).toBe(false)
    expect(isSourced(path.join(DATA, 'skills-repo/microlink/SKILL.md'))).toBe(
      false
    )
  })

  test.each(['repo/.claude/worktrees/www', 'repo (old)/www'])(
    'a checkout at %s ignores the skills folders too',
    folder => {
      const root = path.join(path.parse(ROOT).root, folder)
      const sources = filesystemSourcesAt(root)

      expect(
        isSourced(path.join(root, 'data/skills-repo/x/SKILL.md'), sources)
      ).toBe(false)
      expect(
        sourcing(path.join(root, 'data/skills-content/x.md'), sources).map(
          source => source.options.name
        )
      ).toEqual(['skills-content'])
      expect(isSourced(path.join(root, 'data/oss.json'), sources)).toBe(true)
    }
  )

  test('the blog feed lists posts of the same date in slug order', () => {
    const { plugins } = require(CONFIG)
    const { options } = plugins.find(
      plugin => plugin && plugin.resolve === 'gatsby-plugin-feed'
    )

    expect(options.feeds[0].query.replace(/\s+/g, ' ')).toContain(
      'sort: [ { frontmatter: { date: DESC } } { fields: { slug: ASC } } ]'
    )
  })

  test('the data/ files read through GraphQL stay sourced', () => {
    for (const file of ['authors.yaml', 'oss.json', 'healthcheck.json']) {
      expect(isSourced(path.join(DATA, file))).toBe(true)
    }
  })

  afterEach(() => {
    vi.unstubAllEnvs()
  })

  test.each([
    ['production', 'leaves out', false],
    ['development', 'renders', true]
  ])('%s %s a draft post', (env, _, sourced) => {
    vi.stubEnv('NODE_ENV', env)
    const draft = path.join(ROOT, 'src/content/blog/held.md')
    const sources = filesystemSourcesAt(ROOT, { drafts: [draft] })

    expect(isSourced(draft, sources)).toBe(sourced)
    expect(
      isSourced(path.join(ROOT, 'src/content/blog/other.md'), sources)
    ).toBe(true)
  })

  test('the posts left out of the build are the drafts', () => {
    const blog = path.join(ROOT, 'src/content/blog')
    const posts = fs
      .readdirSync(blog, { recursive: true })
      .filter(file => /\.mdx?$/.test(file))
      .map(file => path.join(blog, file))

    expect(posts.filter(file => !isSourced(file))).toEqual(draftPosts())
  })

  test('every file has one filesystem source, so File node ids never collide', () => {
    for (const { options } of filesystemSources) {
      const file = path.join(options.path, 'page.md')
      expect(sourcing(file).map(source => source.options.name)).toEqual([
        options.name
      ])
    }
  })
})
