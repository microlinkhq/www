import fs from 'node:fs'
import path from 'node:path'
import { slug } from 'github-slugger'
import { describe, expect, test } from 'vitest'

import {
  CHUNK_FACTS,
  OPTIONS,
  SOURCES
} from '../../../../../src/components/pages/markdown/content'
import { CHUNK_EXAMPLE } from '../../../../../src/components/pages/markdown/chunk-example'
import { WEBSITE_TO_MARKDOWN } from '../../../../../src/components/patterns/UseCaseStory/registry/website-to-markdown'

const ROOT = process.cwd()
const DOCS_ROOT = path.join(ROOT, 'src/content')
const OPTION_DOCS = path.join(DOCS_ROOT, 'docs/api/parameters/markdown')
const LANDING = path.join(ROOT, 'src/components/pages/markdown')

const read = file => fs.readFileSync(file, 'utf8')
const readOptionDoc = name => read(path.join(OPTION_DOCS, `${name}.md`))
const collapseWhitespace = text => text.replace(/\s+/g, ' ')

const INDEX_DOC = readOptionDoc('index')
const CHUNK_DOC = readOptionDoc('chunk')
const EXCLUDE_DOC = readOptionDoc('exclude')
const FAQ = collapseWhitespace(
  read(path.join(LANDING, 'product-information.js'))
)
const FACTS = CHUNK_FACTS.join(' ')

const capture = (text, pattern) => {
  const match = text.match(pattern)
  if (!match) throw new Error(`docs no longer state ${pattern}`)
  return match.slice(1)
}

const typeRange = name =>
  capture(
    CHUNK_DOC,
    new RegExp(
      `^- \`${name}\`[^\\n]*from <Type children='(\\d+)'/> to <Type children='(\\d+)'/>`,
      'm'
    )
  )

const [CHUNK_TOKENS, CHUNK_OVERLAP] = capture(
  CHUNK_DOC,
  /up to (\d+) tokens, with (\d+) tokens of overlap/
)
const [TOKENS_MIN, TOKENS_MAX] = typeRange('tokens')
const [OVERLAP_MIN, OVERLAP_MAX] = typeRange('overlap')
const [EXCLUDE_MAX] = capture(EXCLUDE_DOC, /a list of up to (\d+)/)

const documentedOptions = () =>
  [
    ...INDEX_DOC.matchAll(
      /^- \[(\w+)\]\(\/docs\/api\/parameters\/markdown\/\1\)/gm
    )
  ].map(([, name]) => name)

const optionPages = () =>
  fs
    .readdirSync(OPTION_DOCS)
    .map(file => path.basename(file, '.md'))
    .filter(name => name !== 'index')
    .sort()

const landingSources = dir =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const file = path.join(dir, entry.name)
    return entry.isDirectory() ? landingSources(file) : [file]
  })

const DOCS_HREF =
  /href(?:=|: ?)\{?\s*['"`](\/docs\/[^'"`#?]+)(?:#([^'"`]+))?['"`]/g

const docsLinks = () =>
  landingSources(LANDING).flatMap(file =>
    [...read(file).matchAll(DOCS_HREF)].map(([, page, anchor]) => ({
      from: path.relative(ROOT, file),
      page,
      anchor
    }))
  )

const docFile = page =>
  [`${page}.md`, `${page}/index.md`]
    .map(candidate => path.join(DOCS_ROOT, candidate))
    .find(file => fs.existsSync(file))

const headingSlugs = file =>
  [...read(file).matchAll(/^#{1,6} (.+)$/gm)].map(([, text]) => slug(text))

const USE_CASE_PATHS = new Set(
  WEBSITE_TO_MARKDOWN.map(({ slug }) => `/use-cases/${slug}`)
)

describe('markdown landing matches the markdown parameter docs', () => {
  test('lists every option the docs list, in the same order', () => {
    expect(OPTIONS.map(({ name }) => name)).toEqual(documentedOptions())
  })

  test('every documented option has its own docs page', () => {
    expect([...documentedOptions()].sort()).toEqual(optionPages())
  })

  test('the chunk facts state the documented defaults and ranges', () => {
    expect(FACTS).toContain(
      `up to ${CHUNK_TOKENS} tokens by default, any size from ${TOKENS_MIN} to ${TOKENS_MAX}`
    )
    expect(FACTS).toContain(`repeats up to ${CHUNK_OVERLAP} of them`)
    expect(CHUNK_DOC).toContain('o200k_base')
    expect(FACTS).toContain('o200k_base')
  })

  test('the FAQ states the documented chunk defaults and ranges', () => {
    expect(FAQ).toContain(
      `The default is ${CHUNK_TOKENS} tokens per chunk with ${CHUNK_OVERLAP} of overlap`
    )
    expect(FAQ).toContain(
      `markdown.chunk.tokens from ${TOKENS_MIN} to ${TOKENS_MAX}`
    )
    expect(FAQ).toContain(
      `markdown.chunk.overlap from ${OVERLAP_MIN} to ${OVERLAP_MAX}, at most half the chunk size`
    )
    expect(CHUNK_DOC).toContain('at most half of the chunk size')
  })

  test('the exclude limit matches the docs wherever it is stated', () => {
    const exclude = OPTIONS.find(({ name }) => name === 'exclude')
    expect(exclude.description).toContain(`up to ${EXCLUDE_MAX} selectors`)
    expect(FAQ).toContain(`removes up to ${EXCLUDE_MAX} selectors`)
  })

  test('the saved chunks have the shape the API returns', () => {
    const texts = CHUNK_EXAMPLE.chunks.map(({ text }) => text)
    expect(new Set(texts).size).toBe(texts.length)
    expect(CHUNK_EXAMPLE.chunks.length).toBeLessThanOrEqual(CHUNK_EXAMPLE.total)
    for (const chunk of CHUNK_EXAMPLE.chunks) {
      expect(Object.keys(chunk).sort()).toEqual(['headings', 'text', 'tokens'])
      expect(chunk.tokens).toBeGreaterThan(0)
      expect(chunk.tokens).toBeLessThanOrEqual(Number(CHUNK_TOKENS))
      expect(Array.isArray(chunk.headings)).toBe(true)
    }
  })

  test('every source format links to a markdown use case that exists', () => {
    for (const { href } of SOURCES) {
      expect(USE_CASE_PATHS.has(href)).toBe(true)
    }
  })

  test('every docs link on the landing reaches a page and heading that exist', () => {
    const links = docsLinks()
    expect(links.some(({ anchor }) => anchor)).toBe(true)
    expect(
      links.some(
        ({ from }) => path.dirname(from) !== path.relative(ROOT, LANDING)
      )
    ).toBe(true)
    for (const { from, page, anchor } of links) {
      const file = docFile(page)
      expect(file, `${from} links ${page}`).toBeDefined()
      if (anchor) {
        expect(headingSlugs(file), `${from} links ${page}#${anchor}`).toContain(
          anchor
        )
      }
    }
  })
})
