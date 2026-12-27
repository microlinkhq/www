import { readFileSync } from 'node:fs'
import { slug } from 'github-slugger'
import { expect, test } from 'vitest'

const read = file => readFileSync(file, 'utf8')

const DOCS_ANCHOR = /'(\/docs\/[^'#]+)#([^']+)'/g

const headingsOf = page =>
  [...read(`src/content${page}.md`).matchAll(/^#{2,}\s+(.+)$/gm)].map(
    ([, heading]) => slug(heading)
  )

const links = [
  ...read('src/components/pages/scraping/shared.js').matchAll(DOCS_ANCHOR)
].map(([, page, anchor]) => [page, anchor])

test('the types link to sections of the docs', () => {
  expect(links).not.toEqual([])
})

test.each(links)('%s has a #%s section', (page, anchor) => {
  expect(headingsOf(page)).toContain(anchor)
})
