import path from 'node:path'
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

const { plugins } = require('../../gatsby-config.js')

const filesystemSources = plugins.filter(
  plugin => plugin && plugin.resolve === 'gatsby-source-filesystem'
)

const sourcesFor = file =>
  filesystemSources.filter(({ options }) =>
    file.startsWith(options.path + path.sep)
  )

const sourcing = file =>
  sourcesFor(file).filter(
    ({ options }) => !anymatch(options.ignore || [], file)
  )

const isSourced = file => sourcing(file).length > 0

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
