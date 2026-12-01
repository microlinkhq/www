import fs from 'node:fs'
import path from 'node:path'
import { visit } from 'unist-util-visit'
import { expect, test } from 'vitest'

import mdxOptions from '../../../src/plugins/mdx-options'
import { loadGatsbyMdxCompiler } from '../../utils/gatsby-mdx'
import { skippedHeadings } from '../../utils/headings'

const SRC = path.join(process.cwd(), 'src')
const DOCS = path.join(SRC, 'content/docs')

const FRONTMATTER = /^---\n[\s\S]*?\n---\n/
const MARKDOWN_IMPORT = /^import (\w+) from '([^']+\.md)'$/gm
const HEADING_COMPONENT = /^H([1-6])$/

const PAGE_TITLE = { level: 1, text: 'page title' }

const { createProcessor } = await loadGatsbyMdxCompiler()
const processor = createProcessor(mdxOptions)

const textOf = node => {
  let text = ''
  visit(node, ({ value }) => {
    text += value ?? ''
  })
  return text
}

const resolveImport = (specifier, file) =>
  specifier.startsWith('.')
    ? path.resolve(path.dirname(file), specifier)
    : path.join(SRC, specifier)

const componentLevel = ({ name, attributes }) => {
  const [, level] =
    attributes
      .find(attribute => attribute.name === 'forwardedAs')
      ?.value.match(/^h([1-6])$/) ?? name.match(HEADING_COMPONENT)
  return Number(level)
}

const contentHeadings = file => {
  const content = fs.readFileSync(file, 'utf8').replace(FRONTMATTER, '')
  const imports = new Map(
    [...content.matchAll(MARKDOWN_IMPORT)].map(([, name, specifier]) => [
      name,
      resolveImport(specifier, file)
    ])
  )
  const headings = []

  visit(processor.parse(content), node => {
    if (node.type === 'heading') {
      headings.push({ level: node.depth, text: textOf(node) })
    } else if (imports.has(node.name)) {
      headings.push(...contentHeadings(imports.get(node.name)))
    } else if (HEADING_COMPONENT.test(node.name)) {
      headings.push({ level: componentLevel(node), text: textOf(node) })
    }
  })

  return headings
}

const pages = fs
  .readdirSync(DOCS, { recursive: true })
  .filter(file => file.endsWith('.md'))

test('reads the headings of imported content', () => {
  const headingsOf = file => contentHeadings(path.join(DOCS, file))

  const imported = headingsOf('sdk/methods/extract/attr.md')
  expect(imported).not.toEqual([])
  expect(headingsOf('sdk/methods/extract/index.md')).toEqual(
    expect.arrayContaining(imported)
  )
})

test.each([1, 2, 3, 4, 5, 6])(
  'reads forwardedAs h%s over a different component name',
  level => {
    const other = level === 1 ? 2 : 1
    expect(
      componentLevel({
        name: `H${other}`,
        attributes: [{ name: 'forwardedAs', value: `h${level}` }]
      })
    ).toBe(level)
  }
)

test.each([1, 2, 3, 4, 5, 6])('reads an H%s component by its name', level => {
  expect(componentLevel({ name: `H${level}`, attributes: [] })).toBe(level)
})

test.each([
  ['forwardedAs', 'api/parameters/screenshot/overlay.md', 'browser'],
  ['its own level', 'api/basics/format.md', 'status']
])('reads a heading component by %s', (_, file, text) => {
  const [heading] = contentHeadings(path.join(DOCS, file))
  expect(heading).toEqual({ level: 2, text })
})

test.each([
  ['its own H3', 'api/parameters/function.md', 'page', 3],
  ['forwardedAs h3', 'guides/embed/sdk.md', 'React', 3]
])('reads %s from the page', (_, file, text, level) => {
  expect(contentHeadings(path.join(DOCS, file))).toEqual(
    expect.arrayContaining([{ level, text }])
  )
})

test('ignores an h1 written inside a code sample', () => {
  const texts = contentHeadings(path.join(DOCS, 'guides/embed/iframe.md')).map(
    ({ text }) => text
  )
  expect(texts.some(text => text.includes('escapeHtml(title)'))).toBe(false)
})

test.each(pages)('docs/%s never skips a heading level', file => {
  const headings = [PAGE_TITLE, ...contentHeadings(path.join(DOCS, file))]
  expect(skippedHeadings(headings)).toEqual([])
})
