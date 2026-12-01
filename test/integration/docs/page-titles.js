import fs from 'node:fs'
import path from 'node:path'
import { expect, test, vi } from 'vitest'
import { parse } from 'yaml'

import { getActiveRouteName } from '../../../src/components/patterns/Aside/constants.js'
import { getArticleMeta } from '../../../src/helpers/article-meta.js'
import { fullTitle } from '../../../src/helpers/full-title.js'
import { metaTitleProps } from '../../../src/helpers/meta-title.js'

vi.mock('components/icons/Sparkles', () => ({ Sparkles: null }))

const DOCS = path.join(process.cwd(), 'src/content/docs')

const pageTitle = file => {
  const content = fs.readFileSync(path.join(DOCS, file), 'utf8')
  const [, frontmatter] = content.split(/^---$/m)
  const { metaTitle, ...pageFrontmatter } = parse(frontmatter)
  return fullTitle({
    ...getArticleMeta({
      pageFrontmatter,
      isDocPage: true,
      siteName: 'Microlink',
      activeRouteName: getActiveRouteName({ pathname: `/docs/${file}` })
    }),
    ...metaTitleProps(metaTitle)
  })
}

const pages = fs
  .readdirSync(DOCS, { recursive: true })
  .filter(file => file.endsWith('.md'))
  .map(file => ({ file, title: pageTitle(file) }))

test('finds the pages to check', () => {
  expect(pages.length).toBeGreaterThan(0)
})

test('gives every docs page its own title', () => {
  const filesByTitle = Object.groupBy(pages, ({ title }) => title)
  const shared = Object.entries(filesByTitle)
    .filter(([, sameTitle]) => sameTitle.length > 1)
    .map(([title, sameTitle]) => [title, sameTitle.map(({ file }) => file)])
  expect(shared).toEqual([])
})
