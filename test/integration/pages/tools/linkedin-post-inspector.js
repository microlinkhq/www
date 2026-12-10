import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, test } from 'vitest'

const read = file => fs.readFileSync(path.join(process.cwd(), file), 'utf8')

const SECTIONS = 'src/components/pages/linkedin-post-inspector'
const TOOL_PATH = '/tools/linkedin-post-inspector'

const sources = dir =>
  fs
    .readdirSync(path.join(process.cwd(), dir), { withFileTypes: true })
    .flatMap(entry =>
      entry.isDirectory()
        ? sources(path.join(dir, entry.name))
        : [path.join(dir, entry.name)]
    )

const TOOL_SOURCES = [
  'src/pages/tools/linkedin-post-inspector.js',
  'src/helpers/linkedin-post-inspector.js',
  ...sources(SECTIONS)
]

describe('linkedin post inspector page', () => {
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

  test('draws the preview with the shared LinkedIn card', () => {
    expect(read(`${SECTIONS}/result/index.js`)).toContain(
      "from 'components/pages/sharing-debugger/preview/linkedin'"
    )
  })

  test('sizes that card with the same thumbnail cutoff as the checks', () => {
    const preview = read(
      'src/components/pages/sharing-debugger/preview/linkedin.js'
    )
    expect(preview).toContain(
      "import { THUMBNAIL_MAX_WIDTH } from 'helpers/linkedin-post-inspector'"
    )
    expect(preview).not.toMatch(/\b401\b/)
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
