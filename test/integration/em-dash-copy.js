import fs from 'node:fs'
import path from 'node:path'
import { expect, test } from 'vitest'

const SOURCE_DIR = 'src'
const SOURCE_FILE = /\.(js|jsx|json|md|mdx)$/
const PUBLISHED_COPY = ['static/llms.txt']
const EM_DASH = '—'
const MIN_SCANNED_FILES = 1000

const BLOCK_COMMENT = /\/\*[\s\S]*?\*\//g
const LINE_COMMENT = /^\s*\/\/.*$/gm
const EM_DASH_ESCAPE = /\\u2014|\\u\{2014\}/g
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

const copyFiles = () => [...sourceFiles(SOURCE_DIR), ...PUBLISHED_COPY]

export const copyOf = source =>
  source
    .replace(BLOCK_COMMENT, blankOut)
    .replace(LINE_COMMENT, blankOut)
    .replace(EM_DASH_ESCAPE, EM_DASH)
    .replace(MISSING_VALUE_MARK, blankOut)

export const emDashLines = source =>
  copyOf(source)
    .split('\n')
    .flatMap((line, index) => (line.includes(EM_DASH) ? [index + 1] : []))

const filesUnder = dir =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const file = path.join(dir, entry.name)
    if (entry.isDirectory()) return filesUnder(file)
    return [file]
  })

const COPY_ROOTS = ['src/pages', 'src/components', 'src/content']

test('the scan reaches pages, components and docs', () => {
  const files = sourceFiles(SOURCE_DIR)
  expect(files.length).toBeGreaterThan(MIN_SCANNED_FILES)
  for (const area of ['src/pages/', 'src/components/', 'src/content/docs/']) {
    expect(files.some(file => file.startsWith(area))).toBe(true)
  }
})

test('the scan covers every extension those trees contain', () => {
  const extensions = COPY_ROOTS.flatMap(filesUnder).map(file =>
    path.extname(file)
  )
  for (const extension of new Set(extensions)) {
    expect(SOURCE_FILE.test(`page${extension}`)).toBe(true)
  }
  expect(SOURCE_FILE.test('guide.mdx')).toBe(true)
})

test('copy is told apart from comments and missing value marks', () => {
  const source = [
    "const a = 'Fast — and cheap'",
    '// note — ignored',
    '/* block — ignored */',
    "const empty = value ?? '—'",
    '{/* jsx — ignored */}',
    'Docs line — kept',
    "const escaped = '\\u2014 enter'",
    "const braced = '\\u{2014} enter'",
    "const missingEscape = '\\u2014'"
  ].join('\n')
  expect(emDashLines(source)).toEqual([1, 6, 7, 8])
})

test('the scan includes the published docs index', () => {
  expect(copyFiles()).toContain('static/llms.txt')
})

test('no em dash in the copy of any page, component or doc', () => {
  const offenders = copyFiles()
    .filter(file => !TEXT_FROM_OTHER_SITES.has(file))
    .flatMap(file =>
      emDashLines(fs.readFileSync(file, 'utf8')).map(line => `${file}:${line}`)
    )
  expect(offenders).toEqual([])
})
