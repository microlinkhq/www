import fs from 'node:fs'
import { describe, expect, test } from 'vitest'
import { SRC, relative, walk } from '../utils/jsx-source'

const USE_CASE_PAGES = [
  'src/pages/use-cases/',
  'src/components/pages/use-cases/'
]
const INDEX_IMPORT = /from\s+['"][^'"]*\/UseCaseStory(\/index)?['"]/

describe('UseCaseStory imports', () => {
  test('only use case pages load every section through the index', () => {
    const offenders = walk(SRC)
      .filter(file => INDEX_IMPORT.test(fs.readFileSync(file, 'utf8')))
      .map(relative)
      .filter(file => !USE_CASE_PAGES.some(folder => file.startsWith(folder)))

    expect(offenders).toEqual([])
  })
})
