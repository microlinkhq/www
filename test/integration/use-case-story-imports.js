import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, test } from 'vitest'
import { SRC, relative } from '../utils/jsx-source'

const USE_CASE_PAGES = [
  'src/pages/use-cases/',
  'src/components/pages/use-cases/'
]
const IMPORTING_FILE = /\.(jsx?|tsx?|mdx?)$/
const INDEX_IMPORT =
  /(from\s+|import\(\s*|require\(\s*)['"][^'"]*\/UseCaseStory(\/index(\.js)?)?['"]/

const sources = () =>
  fs
    .readdirSync(SRC, { recursive: true })
    .filter(file => IMPORTING_FILE.test(file))
    .map(file => path.join(SRC, file))

describe('UseCaseStory imports', () => {
  test('only use case pages load every section through the index', () => {
    const offenders = sources()
      .filter(file => INDEX_IMPORT.test(fs.readFileSync(file, 'utf8')))
      .map(relative)
      .filter(file => !USE_CASE_PAGES.some(folder => file.startsWith(folder)))

    expect(offenders).toEqual([])
  })
})
