import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, test } from 'vitest'

import {
  CHUNK_FACTS,
  OPTIONS,
  SOURCES
} from '../../../../../src/components/pages/markdown/content'
import { CHUNK_EXAMPLE } from '../../../../../src/components/pages/markdown/chunk-example'
import { WEBSITE_TO_MARKDOWN } from '../../../../../src/components/patterns/UseCaseStory/registry/website-to-markdown'

const DOCS = fs.readFileSync(
  path.join(process.cwd(), 'src/content/docs/api/parameters/markdown.md'),
  'utf8'
)

const tableNames = heading => {
  const section = DOCS.slice(DOCS.indexOf(heading))
  const table = section.slice(0, section.indexOf('\n\n', section.indexOf('|')))
  return [...table.matchAll(/^\| `([a-zA-Z]+)`/gm)].map(([, name]) => name)
}

const USE_CASE_PATHS = new Set(
  WEBSITE_TO_MARKDOWN.map(({ slug }) => `/use-cases/${slug}`)
)

describe('markdown landing matches the markdown parameter docs', () => {
  test('lists every option the docs table lists, and no other', () => {
    expect(OPTIONS.map(({ name }) => name)).toEqual(tableNames('## Options'))
  })

  test('states the chunk defaults and ranges the docs state', () => {
    const facts = CHUNK_FACTS.join(' ')
    for (const number of ['512', '64', '256', '8192']) {
      expect(DOCS).toContain(number)
      expect(facts).toContain(number)
    }
    expect(DOCS).toContain('o200k_base')
    expect(facts).toContain('o200k_base')
  })

  test('the saved chunks have the shape the API returns', () => {
    expect(CHUNK_EXAMPLE.chunks.length).toBeLessThanOrEqual(CHUNK_EXAMPLE.total)
    for (const chunk of CHUNK_EXAMPLE.chunks) {
      expect(Object.keys(chunk).sort()).toEqual(['headings', 'text', 'tokens'])
      expect(chunk.tokens).toBeGreaterThan(0)
      expect(chunk.tokens).toBeLessThanOrEqual(512)
      expect(Array.isArray(chunk.headings)).toBe(true)
    }
  })

  test('every source format links to a markdown use case that exists', () => {
    for (const { href } of SOURCES) {
      expect(USE_CASE_PATHS.has(href)).toBe(true)
    }
  })
})
