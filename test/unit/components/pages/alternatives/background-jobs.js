import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { describe, expect, test } from 'vitest'

import * as docraptor from '../../../../../src/components/pages/docraptor/shared'
import * as gotenberg from '../../../../../src/components/pages/gotenberg/shared'
import * as pdfshift from '../../../../../src/components/pages/pdfshift/shared'
import * as renderkit from '../../../../../src/components/pages/renderkit/shared'
import * as scraperapi from '../../../../../src/components/pages/scraperapi/shared'
import * as screenshotone from '../../../../../src/components/pages/screenshotone/shared'
import * as thumio from '../../../../../src/components/pages/thumio/shared'
import { renderMarkup } from '../../../../utils/render-markup'

const PAGES = {
  docraptor,
  gotenberg,
  pdfshift,
  renderkit,
  scraperapi,
  screenshotone,
  thumio
}

const BLOG_POSTS = ['best-html-to-pdf-apis', 'best-screenshot-apis']

const BACKGROUND_ROW = /^(async|background capture)/i
const DENIES_BACKGROUND_JOBS =
  /Microlink (is synchronous|answers every request synchronously|does not (have|expose) native async)|\bno (webhooks|job queue)|\bor webhooks?\b/i

const plainText = node =>
  renderMarkup(node)
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;|\u00a0/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

describe('alternative pages say Microlink runs background jobs', () => {
  test.each(Object.entries(PAGES))('%s', (name, page) => {
    const { rows, competitorKey = name, caption } = page.COMPARISON
    const row = rows.find(({ feature }) =>
      BACKGROUND_ROW.test(plainText(feature))
    )
    expect(row).toMatchObject({ microlink: true, [competitorKey]: true })
    expect(plainText(row.note)).not.toBe('')

    const copy = [
      caption,
      page.HONESTY.caption,
      ...page.HONESTY.items.flatMap(item => [item.title, item.description]),
      ...rows.map(({ note }) => note ?? ''),
      ...page.FAQ_ITEMS.flatMap(({ text, answer }) => [text, answer ?? ''])
    ].map(plainText)
    expect(copy.filter(text => DENIES_BACKGROUND_JOBS.test(text))).toEqual([])
    expect(plainText(page.HONESTY.caption)).not.toMatch(/webhook|callback/i)
  })

  test.each(BLOG_POSTS)('blog post %s', slug => {
    const post = readFileSync(resolve(`src/content/blog/${slug}.md`), 'utf8')
    expect(post).not.toMatch(DENIES_BACKGROUND_JOBS)
  })

  test.each([
    ['scraperapi', scraperapi, /last two/, 2],
    ['thumio', thumio, /last three rows/, 3]
  ])('%s caption counts its closing rows', (name, page, wording, count) => {
    expect(plainText(page.COMPARISON.caption)).toMatch(wording)
    const closing = page.COMPARISON.rows.slice(-count - 1)
    expect(closing.map(({ microlink }) => microlink !== false)).toEqual([
      true,
      ...Array(count).fill(false)
    ])
  })
})
