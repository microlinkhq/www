import fs from 'node:fs'
import path from 'node:path'
import { expect, test } from 'vitest'

const SOURCE_DIR = 'src'
const SOURCE_FILE = /\.(js|md|mdx)$/
const EM_DASH = '—'
const MIN_SCANNED_FILES = 1000

const BLOCK_COMMENT = /\/\*[\s\S]*?\*\//g
const LINE_COMMENT = /^\s*\/\/.*$/gm
const MISSING_VALUE_MARK = /(['"`])—\1/g

const TEXT_FROM_OTHER_SITES = new Set([
  'src/components/pages/sharing-debugger/preview/utils.js',
  'src/data/google-examples.js'
])

const sourceFiles = dir =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const file = path.join(dir, entry.name)
    if (entry.isDirectory()) return sourceFiles(file)
    return SOURCE_FILE.test(entry.name) ? [file] : []
  })

const blankOut = match => match.replace(/[^\n]/g, ' ')

export const copyOf = source =>
  source
    .replace(BLOCK_COMMENT, blankOut)
    .replace(LINE_COMMENT, blankOut)
    .replace(MISSING_VALUE_MARK, blankOut)

export const emDashLines = source =>
  copyOf(source)
    .split('\n')
    .flatMap((line, index) => (line.includes(EM_DASH) ? [index + 1] : []))

test('the scan reaches pages, components and docs', () => {
  const files = sourceFiles(SOURCE_DIR)
  expect(files.length).toBeGreaterThan(MIN_SCANNED_FILES)
  for (const area of ['src/pages/', 'src/components/', 'src/content/docs/']) {
    expect(files.some(file => file.startsWith(area))).toBe(true)
  }
})

test('copy is told apart from comments and missing value marks', () => {
  const source = [
    "const a = 'Fast — and cheap'",
    '// note — ignored',
    '/* block — ignored */',
    "const empty = value ?? '—'",
    '{/* jsx — ignored */}',
    'Docs line — kept'
  ].join('\n')
  expect(emDashLines(source)).toEqual([1, 6])
})

test('no em dash in the copy of any page, component or doc', () => {
  const offenders = sourceFiles(SOURCE_DIR)
    .filter(file => !TEXT_FROM_OTHER_SITES.has(file))
    .flatMap(file =>
      emDashLines(fs.readFileSync(file, 'utf8')).map(line => `${file}:${line}`)
    )
  expect(offenders).toEqual([])
})
