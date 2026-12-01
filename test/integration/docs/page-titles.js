import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, test } from 'vitest'
import { parse } from 'yaml'

import { getArticleMeta } from '../../../src/helpers/article-meta.js'
import { fullTitle } from '../../../src/helpers/full-title.js'
import { metaTitleProps } from '../../../src/helpers/meta-title.js'

const DOCS = path.join(process.cwd(), 'src/content/docs')

const pageTitle = ({ title, metaTitle }, activeRouteName) =>
  fullTitle({
    ...getArticleMeta({
      pageFrontmatter: { title },
      isDocPage: true,
      siteName: 'Microlink',
      activeRouteName
    }),
    ...metaTitleProps(metaTitle)
  })

const pagesOf = (dir, activeRouteName) =>
  fs
    .readdirSync(path.join(DOCS, dir), { recursive: true })
    .filter(file => file.endsWith('.md'))
    .map(file => {
      const content = fs.readFileSync(path.join(DOCS, dir, file), 'utf8')
      const [, frontmatter] = content.split(/^---$/m)
      return { file, title: pageTitle(parse(frontmatter), activeRouteName) }
    })

describe.each([
  ['sdk', 'SDK'],
  ['api', 'API'],
  ['cards', 'Cards'],
  ['guides', 'Guides']
])('docs/%s', (dir, activeRouteName) => {
  const pages = pagesOf(dir, activeRouteName)

  test('finds the pages to check', () => {
    expect(pages.length).toBeGreaterThan(0)
  })

  test('gives every page its own title', () => {
    const filesByTitle = Object.groupBy(pages, ({ title }) => title)
    const shared = Object.entries(filesByTitle)
      .filter(([, sameTitle]) => sameTitle.length > 1)
      .map(([title, sameTitle]) => [title, sameTitle.map(({ file }) => file)])
    expect(shared).toEqual([])
  })
})
