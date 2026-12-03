import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, test } from 'vitest'

import { fullTitle } from '../../src/helpers/full-title'

const SOURCE_DIR = 'src'
const SOURCE_FILE = /\.(js|md|mdx)$/
const EM_DASH = '—'
const QUOTE = '([\'`"])(.*?)\\1'

const pattern = source => new RegExp(source, 'g')

const TITLE_SOURCES = [
  pattern(`metaTitle:?\\s*=?\\s*${QUOTE}`),
  pattern(`<Meta\\s+title=${QUOTE}`),
  pattern(`meta:\\s*\\{\\s*title:\\s*${QUOTE}`),
  pattern(`export const META = \\{\\s*title:\\s*${QUOTE}`),
  pattern(`head:\\s*\\{\\s*title:\\s*${QUOTE}`),
  pattern(`hub:\\s*\\{\\s*title:\\s*${QUOTE}`),
  pattern(
    `export const CUSTOMERS_HUB = \\{\\s*name:\\s*['\`"][^'\`"]*['\`"],\\s*title:\\s*${QUOTE}`
  )
]

const REQUIRED_SOURCES = [
  pattern(`metaTitle:?[ \\t]*=?[ \\t]*${QUOTE}`),
  pattern(`metaTitle:?[ \\t]*=?[ \\t]*\\n\\s*${QUOTE}`),
  pattern(`<Meta\\s+title=${QUOTE}`),
  pattern(`meta:\\s*\\{\\s*title:\\s*${QUOTE}`),
  pattern(`export const META = \\{\\s*title:\\s*${QUOTE}`),
  pattern(`head:\\s*\\{\\s*title:\\s*${QUOTE}`),
  pattern(`hub:\\s*\\{\\s*title:\\s*${QUOTE}`),
  pattern(
    `export const CUSTOMERS_HUB = \\{\\s*name:\\s*['\`"][^'\`"]*['\`"],\\s*title:\\s*${QUOTE}`
  )
]

const META_TEMPLATE_TITLE = /<Meta\b[^>]*?\btitle=\{`([^`]*)`/gs

const sourceFiles = dir =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const file = path.join(dir, entry.name)
    if (entry.isDirectory()) return sourceFiles(file)
    return SOURCE_FILE.test(entry.name) ? [file] : []
  })

const read = file => fs.readFileSync(file, 'utf8')

const titlesFrom = (source, expression) =>
  [...source.matchAll(expression)].map(match => match[2] ?? match[1])

const frontmatterBlock = source => {
  if (!source.startsWith('---')) return ''
  return source.split(/^---$/m)[1] || ''
}

const frontmatterTitles = source =>
  [
    ...frontmatterBlock(source).matchAll(
      /^(?:title|metaTitle):\s*(['"])(.*?)\1/gm
    )
  ].map(match => match[2])

const templateTitles = source =>
  [...source.matchAll(META_TEMPLATE_TITLE)].map(([, template]) =>
    template.replace(/\$\{[^}]*\}/g, '')
  )

const pageTitles = () =>
  sourceFiles(SOURCE_DIR).flatMap(file => {
    const source = read(file)
    const titles = TITLE_SOURCES.flatMap(expression =>
      titlesFrom(source, expression)
    )
    return [
      ...titles,
      ...frontmatterTitles(source),
      ...templateTitles(source)
    ].map(title => ({ file, title }))
  })

const keyOf = ({ file, title }) => `${file}\0${title}`

describe('page titles', () => {
  const titles = pageTitles()
  const files = sourceFiles(SOURCE_DIR)

  test('finds the titles of every kind of page', () => {
    const seen = new Set(titles.map(({ file }) => file))
    expect(seen.size).toBeGreaterThan(300)
    expect([...seen].some(file => file.includes('/embed-url/'))).toBe(true)
    expect([...seen].some(file => file.includes('/lang/config/'))).toBe(true)
    expect([...seen].some(file => file.startsWith('src/content/'))).toBe(true)
    expect([...seen].some(file => file.endsWith('/html/shared.js'))).toBe(true)
  })

  test('includes every document title', () => {
    const scanned = new Set(titles.map(keyOf))
    const required = files.flatMap(file => {
      const source = read(file)
      const found = [
        ...REQUIRED_SOURCES.flatMap(expression =>
          titlesFrom(source, expression)
        ),
        ...[
          ...frontmatterBlock(source).matchAll(/^title:\s*(['"])(.*?)\1/gm)
        ].map(match => match[2]),
        ...templateTitles(source)
      ]
      return found.map(title => ({ file, title }))
    })
    const missed = required
      .filter(item => !scanned.has(keyOf(item)))
      .map(({ file, title }) => `${file}: ${title}`)
    expect(
      required.filter(({ file }) => file.includes('ucam-map.js')).length
    ).toBeGreaterThan(0)
    expect(required.length).toBeGreaterThan(300)
    expect(missed).toEqual([])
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
