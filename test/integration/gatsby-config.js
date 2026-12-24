import fs from 'node:fs'
import path from 'node:path'
import { compileFunction } from 'node:vm'
import { createRequire } from 'node:module'
import { describe, expect, test } from 'vitest'

const require = createRequire(import.meta.url)
const ROOT = process.cwd()
const DATA = path.join(ROOT, 'data')

const resolveFrom = (fromFile, id) => createRequire(fromFile).resolve(id)

const pluginEntry = require.resolve('gatsby-source-filesystem/gatsby-node.js')
const chokidarEntry = resolveFrom(pluginEntry, 'chokidar')
const anymatchModule = require(resolveFrom(chokidarEntry, 'anymatch'))
const anymatch = anymatchModule.default || anymatchModule

const CONFIG = path.join(ROOT, 'gatsby-config.js')

const filesystemSourcesAt = root => {
  const module = { exports: {} }
  compileFunction(fs.readFileSync(CONFIG, 'utf8'), [
    'require',
    'module',
    '__dirname'
  ])(createRequire(CONFIG), module, root)
  return module.exports.plugins.filter(
    plugin => plugin && plugin.resolve === 'gatsby-source-filesystem'
  )
}

const filesystemSources = filesystemSourcesAt(ROOT)

const sourcesFor = (file, sources = filesystemSources) =>
  sources.filter(({ options }) => file.startsWith(options.path + path.sep))

const sourcing = (file, sources) =>
  sourcesFor(file, sources).filter(
    ({ options }) => !anymatch(options.ignore || [], file)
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

  test('a checkout under a dot folder ignores the skills folders too', () => {
    const root = path.join(path.parse(ROOT).root, 'repo/.claude/worktrees/www')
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
  })

  test('the data/ files read through GraphQL stay sourced', () => {
    for (const file of ['authors.yaml', 'oss.json', 'healthcheck.json']) {
      expect(isSourced(path.join(DATA, file))).toBe(true)
    }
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
