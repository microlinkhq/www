import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, test } from 'vitest'

import { fullTitle } from '../../src/helpers/full-title'

const SOURCE_DIR = 'src'
const SOURCE_FILE = /\.(js|md|mdx)$/
const EM_DASH = '—'

const TITLE_SOURCES = [
  /metaTitle:?\s*=?\s*(['`"])(.*?)\1/g,
  /<Meta\s+title=(['`"])(.*?)\1/g,
  /meta: \{\s*title: *(['`])(.*?)\1/g
]

const sourceFiles = dir =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const file = path.join(dir, entry.name)
    if (entry.isDirectory()) return sourceFiles(file)
    return SOURCE_FILE.test(entry.name) ? [file] : []
  })

const pageTitles = () =>
  sourceFiles(SOURCE_DIR).flatMap(file => {
    const source = fs.readFileSync(file, 'utf8')
    return TITLE_SOURCES.flatMap(pattern =>
      [...source.matchAll(pattern)].map(([, , title]) => ({ file, title }))
    )
  })

describe('page titles', () => {
  const titles = pageTitles()

  test('finds the titles of every kind of page', () => {
    const files = new Set(titles.map(({ file }) => file))
    expect(files.size).toBeGreaterThan(300)
    expect([...files].some(file => file.includes('/embed-url/'))).toBe(true)
    expect([...files].some(file => file.includes('/lang/config/'))).toBe(true)
    expect([...files].some(file => file.startsWith('src/content/'))).toBe(true)
  })

  test('no title uses an em dash', () => {
    const withEmDash = titles
      .filter(({ title }) => title.includes(EM_DASH))
      .map(({ file, title }) => `${file}: ${title}`)
    expect(withEmDash).toEqual([])
  })

  test('the site name is joined with a hyphen', () => {
    expect(fullTitle({ title: 'Pricing', name: 'Microlink' })).toBe(
      'Pricing - Microlink'
    )
  })
})
