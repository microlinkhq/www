import { readdirSync } from 'node:fs'
import path from 'node:path'
import { expect, test } from 'vitest'

import { read } from '../../utils/mql-examples'

const PAGES = {
  'src/content/docs/api/parameters/crawl.md': [
    'With `depth`, every page counts, also one that is already in the [cache](/docs/api/basics/cache).',
    'Without [depth](#depth), a page served from the [cache](/docs/api/basics/cache) at the edge is free. With it, every page counts;'
  ],
  'src/content/docs/sdk/methods/crawl.md': [
    'Without `depth`, a page served from the [cache](/docs/api/basics/cache) at the edge is free. With [depth](#follow-the-links-of-the-pages), every page counts.'
  ],
  'src/content/docs/api/basics/rate-limit.md': [
    'is free, except in a crawl with [depth](/docs/api/parameters/crawl#depth), where every page counts.'
  ],
  'src/content/docs/guides/common/crawl-a-site.md': [
    'are free, except with [depth](/docs/api/parameters/crawl#depth), where every page counts.'
  ],
  'src/components/pages/crawl/cost.js': [
    'Pages served from the edge cache are free, except with depth, where every page counts.'
  ],
  'src/components/pages/use-cases/website-to-markdown/documentation-site.js': [
    'each page that isn’t cached as one, and each call that checks it or reads its pages as one. With depth, cached pages count too.'
  ]
}

const SOURCE_SPACE = /(?:\s|&nbsp;|\\u00a0|\{' '\})+/g

const FREE_WITHOUT_EXCEPTION =
  /except the ones served from the|edge cache\S* are free\.|at the edge is free\. (?!With )/

const CACHED_PAGE_PRICE =
  /(?:edge cache|at the edge)[^.]{0,30}\bfree\b|except[^.]{0,60}edge cache|isn’t cached/i

const POSTS_WITHOUT_DEPTH = ['src/content/blog/introducing-crawl.md']

const readText = file => read(file).replace(SOURCE_SPACE, ' ')

const sourceFiles = readdirSync('src', { recursive: true })
  .filter(file => /\.(js|md)$/.test(file))
  .map(file => path.posix.join('src', file.split(path.sep).join('/')))

test.each([
  'edge cache',
  'edge\n    cache',
  'edge&nbsp;cache',
  'edge\\u00a0cache',
  "edge{' '}cache"
])('reads %j in a source file as two words and one space', source => {
  expect(source.replace(SOURCE_SPACE, ' ')).toBe('edge cache')
})

test('a cost statement that starts a sentence is found', () => {
  expect('Edge cache hits are free.').toMatch(CACHED_PAGE_PRICE)
})

test('every page that prices a cached page of a crawl is checked', () => {
  const pricing = sourceFiles.filter(file => {
    const text = readText(file)
    return /crawl/i.test(text) && CACHED_PAGE_PRICE.test(text)
  })
  expect(pricing.sort()).toEqual(
    [...Object.keys(PAGES), ...POSTS_WITHOUT_DEPTH].sort()
  )
})

test.each(Object.entries(PAGES))(
  '%s says that every page of a crawl with depth counts',
  (file, sentences) => {
    const page = readText(file)
    sentences.forEach(sentence => expect(page).toContain(sentence))
    expect(page).not.toMatch(FREE_WITHOUT_EXCEPTION)
  }
)
