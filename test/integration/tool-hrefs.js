import fs from 'node:fs'
import path from 'node:path'
import { expect, test } from 'vitest'

const SOURCE_DIRECTORY = path.join(process.cwd(), 'src')

const read = file => fs.readFileSync(path.join(SOURCE_DIRECTORY, file), 'utf8')

const hrefsIn = source =>
  Array.from(source.matchAll(/'(\/tools\/[^']+)'/g), ([, href]) => href)

const NAMED_TOOLS = new RegExp(
  [
    /TOOL_HREFS = \[[^\]]*\]/,
    /toolHrefs=\{\[[^\]]*\]/,
    /findTool\('[^']+'\)/,
    /<ToolCard href='[^']+'/,
    /cta: \{[^{}]*href: '[^']+'/
  ]
    .map(({ source }) => source)
    .join('|'),
  'g'
)

const requested = fs
  .readdirSync(SOURCE_DIRECTORY, { recursive: true })
  .filter(file => file.endsWith('.js'))
  .flatMap(file =>
    (read(file).match(NAMED_TOOLS) ?? [])
      .flatMap(hrefsIn)
      .map(href => [href, file])
  )

const catalog = read('components/patterns/Tools/toolCatalog.js')

test('pages name tools to feature', () => {
  expect(requested.length).toBeGreaterThan(0)
})

test.each(['markdown', 'metadata', 'pdf', 'screenshot'])(
  'the %s language pages name the tool they feature',
  product => {
    const files = requested.map(([, file]) => file)
    expect(files).toContain(`components/pages/${product}/lang/landing.js`)
  }
)

test.each(requested)('%s, featured by %s, is in the catalog', href => {
  expect(catalog).toContain(`href: '${href}'`)
})
