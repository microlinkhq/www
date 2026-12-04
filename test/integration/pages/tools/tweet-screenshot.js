import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, test } from 'vitest'

const read = file => fs.readFileSync(path.join(process.cwd(), file), 'utf8')

const SECTIONS = 'src/components/pages/tweet-screenshot'
const TOOL_PATH = '/tools/tweet-screenshot'
const USE_CASE_PATH = '/use-cases/social-media/tweet-screenshots'

const sources = dir =>
  fs
    .readdirSync(path.join(process.cwd(), dir), { withFileTypes: true })
    .flatMap(entry =>
      entry.isDirectory()
        ? sources(path.join(dir, entry.name))
        : [path.join(dir, entry.name)]
    )

const TOOL_SOURCES = [
  'src/pages/tools/tweet-screenshot.js',
  'src/helpers/tweet-screenshot.js',
  ...sources(SECTIONS)
]

describe('tweet screenshot page', () => {
  test.each([
    'src/components/patterns/Tools/toolCatalog.js',
    'src/components/patterns/Toolbar/ToolbarLinks.js',
    'src/components/patterns/Footer/Footer.js',
    'src/pages/tools.js'
  ])('is linked from %s', file => {
    expect(read(file)).toMatch(
      new RegExp(`['"](https://microlink\\.io)?${TOOL_PATH}['"]`)
    )
  })

  test('links to the use case from the code section and the FAQ', () => {
    expect(read(`${SECTIONS}/shared.js`)).toContain(`'${USE_CASE_PATH}'`)
    expect(read(`${SECTIONS}/api.js`)).toMatch(/href=\{USE_CASE_PATH\}/)
    expect(read(`${SECTIONS}/faq.js`)).toMatch(/href=\{USE_CASE_PATH\}/)
  })

  test('points at a published use case', () => {
    const registry = read(
      'src/components/patterns/UseCaseStory/registry/social-media.js'
    )
    const entry = registry.slice(
      registry.indexOf("slug: 'social-media/tweet-screenshots'")
    )
    expect(entry.slice(0, entry.indexOf('related'))).not.toMatch(/draft: true/)
  })

  test.each(TOOL_SOURCES)('%s calls the API only through the helper', file => {
    const source = read(file)
    expect(source).not.toMatch(/api\.microlink\.io|pro\.microlink\.io/)
    expect(source).not.toMatch(/apiKey/)
  })

  test.each(TOOL_SOURCES)('%s keeps em dashes and three dots out', file => {
    const source = read(file)
    expect(source).not.toMatch(/—/)
    expect(source).not.toMatch(/\.\.\.(?![\w(['"{])/)
  })
})
