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

test.each(Object.entries(PAGES))(
  '%s says that every page of a crawl with depth counts',
  (file, sentences) => {
    const page = read(file).replace(SOURCE_SPACE, ' ')
    sentences.forEach(sentence => expect(page).toContain(sentence))
    expect(page).not.toMatch(FREE_WITHOUT_EXCEPTION)
  }
)
