import fs from 'node:fs'
import { describe, expect, test } from 'vitest'

import { EMBED_INDEXABLE } from '../../../../src/components/pages/embed-url/indexable'

const PAGES_DIR = 'src/pages/tools/embed-url'
const PROVIDERS_FILE = 'src/pages/embed/providers.js'
const NOT_LISTED_IN_PROVIDERS = ['youtube-shorts']

const SLUG = /\bslug: '([^']+)'/g
const PROVIDERS_ARRAY = /const PROVIDERS = \[\n([\s\S]*?)\n\]/

const read = file => fs.readFileSync(file, 'utf8')
const slugsIn = source => [...source.matchAll(SLUG)].map(([, slug]) => slug)

const pages = fs
  .readdirSync(PAGES_DIR)
  .filter(file => file !== 'index.js')
  .map(file => file.replace(/\.js$/, ''))
  .sort()

const listed = slugsIn(read(PROVIDERS_FILE).match(PROVIDERS_ARRAY)[1])

describe('embed provider lists', () => {
  test('every page declares its file name as its slug', () => {
    const mismatched = pages.filter(
      page => slugsIn(read(`${PAGES_DIR}/${page}.js`)).join() !== page
    )
    expect(pages.length).toBeGreaterThan(300)
    expect(mismatched).toEqual([])
  })

  test('/embed/providers lists every provider page exactly once', () => {
    expect([...listed, ...NOT_LISTED_IN_PROVIDERS].sort()).toEqual(pages)
  })

  test('every indexable slug has a page and appears once', () => {
    expect(EMBED_INDEXABLE.filter(slug => !pages.includes(slug))).toEqual([])
    expect(new Set(EMBED_INDEXABLE).size).toBe(EMBED_INDEXABLE.length)
  })
})
