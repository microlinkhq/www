import fs from 'node:fs'
import path from 'node:path'
import { expect, test } from 'vitest'

import { SRC, relative } from '../utils/jsx-source'

const BROWSER_ENTRIES = ['pages', 'templates', 'content']
const SOURCE = /\.(jsx?|tsx?|mdx?)$/
const IMPORT =
  /(?:\bfrom\s*|\bimport\s*\(?\s*|\brequire\s*\(\s*)['"]([^'"]+)['"]/g
const EXTENSIONS = ['', '.js', '.jsx', '.ts', '.tsx', '.json', '/index.js']

const isFile = file => fs.existsSync(file) && fs.statSync(file).isFile()

const resolveImport = (request, importer) => {
  const base = path.resolve(
    request.startsWith('.') ? path.dirname(importer) : SRC,
    request
  )
  return EXTENSIONS.map(extension => base + extension).find(isFile)
}

const importsOf = file =>
  SOURCE.test(file)
    ? [...fs.readFileSync(file, 'utf8').matchAll(IMPORT)].flatMap(
        ([, request]) => resolveImport(request, file) ?? []
      )
    : []

const entries = () => [
  path.resolve('gatsby-browser.js'),
  ...BROWSER_ENTRIES.flatMap(folder =>
    fs
      .readdirSync(path.join(SRC, folder), { recursive: true })
      .filter(file => SOURCE.test(file))
      .map(file => path.join(SRC, folder, file))
  )
]

const browserFiles = () => {
  const files = new Set(entries())
  for (const file of files) {
    for (const imported of importsOf(file)) files.add(imported)
  }
  return [...files].map(relative)
}

test('no browser code imports the git timestamp files', () => {
  const files = browserFiles()

  expect(files).toEqual(
    expect.arrayContaining([
      'gatsby-browser.js',
      'src/pages/index.js',
      'src/templates/index.js',
      'src/content/terms.md',
      'src/components/elements/Meta/Meta.js'
    ])
  )
  expect(files.filter(file => /data\/git-timestamps/.test(file))).toEqual([])
})
