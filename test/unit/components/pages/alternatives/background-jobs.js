import { readdirSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { describe, expect, test, vi } from 'vitest'

import { ALTERNATIVES } from '../../../../../src/helpers/alternatives'
import {
  DETACHED_REQUEST_TIMEOUT_MINUTES,
  PRO_PLAN_REQUEST_TIMEOUT_SECONDS
} from '../../../../../src/helpers/plan-timeouts'
import { renderMarkup } from '../../../../utils/render-markup'

vi.mock('helpers/template', () => ({ template: value => value }))

const modules = import.meta.glob(
  '../../../../../src/components/pages/*/shared.js'
)

const pageOf = slug =>
  modules[`../../../../../src/components/pages/${slug}/shared.js`]()

const SLUGS = ALTERNATIVES.map(({ slug }) => slug).sort()

const SLUGS_COMPARING_BACKGROUND_JOBS = [
  'docraptor',
  'firecrawl',
  'gotenberg',
  'pdfshift',
  'renderkit',
  'scraperapi',
  'screenshotone',
  'thumio'
]

const BLOG_POSTS = readdirSync(resolve('src/content/blog')).filter(file =>
  /^best-.*\.md$/.test(file)
)

const BACKGROUND_ROW = /async|webhook|callback|background/i
const DENIES_BACKGROUND_JOBS =
  /Microlink (is synchronous|answers every request synchronously|does not (have|expose) native async)|\bno (webhooks|job queue)|\bor webhooks?\b|\b(own|leaves) the queue\b/i

const plainText = node =>
  renderMarkup(node)
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;|\u00a0/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

const copyOf = ({ COMPARISON, HONESTY, FAQ_ITEMS = [] }) =>
  [
    COMPARISON?.caption,
    ...(COMPARISON?.rows ?? []).map(({ note }) => note),
    HONESTY?.caption,
    ...(HONESTY?.items ?? []).flatMap(item => [item.title, item.description]),
    ...FAQ_ITEMS.flatMap(({ text, answer }) => [text, answer])
  ]
    .filter(Boolean)
    .map(plainText)

const backgroundRowsOf = ({ COMPARISON }) =>
  (COMPARISON?.rows ?? []).filter(({ feature }) =>
    BACKGROUND_ROW.test(plainText(feature ?? ''))
  )

describe('alternative pages say Microlink runs background jobs', () => {
  test('every page comparing background jobs keeps its row', async () => {
    const rows = await Promise.all(
      SLUGS.map(async slug => backgroundRowsOf(await pageOf(slug)))
    )
    expect(SLUGS.filter((_, index) => rows[index].length > 0)).toEqual(
      SLUGS_COMPARING_BACKGROUND_JOBS
    )
  })

  test.each(SLUGS)('%s', async slug => {
    const page = await pageOf(slug)
    const copy = copyOf(page)

    for (const row of backgroundRowsOf(page)) {
      const competitorKey = page.COMPARISON.competitorKey ?? slug
      expect(row).toMatchObject({ microlink: true, [competitorKey]: true })
      expect(plainText(row.note)).not.toBe('')
    }

    expect(copy.filter(text => DENIES_BACKGROUND_JOBS.test(text))).toEqual([])
    expect(plainText(page.HONESTY?.caption ?? '')).not.toMatch(
      /webhook|callback/i
    )
  })

  test.each(SLUGS)(
    '%s states the detach budget next to the request timeout',
    async slug => {
      const { FAQ_ITEMS = [] } = await pageOf(slug)
      const capped = FAQ_ITEMS.flatMap(({ text, answer }) =>
        [text, answer].filter(Boolean).map(plainText)
      ).filter(text =>
        new RegExp(
          `\\b${PRO_PLAN_REQUEST_TIMEOUT_SECONDS}\\b.*(timeout|free plan)|(stops at|timeout).*\\bPro at ${PRO_PLAN_REQUEST_TIMEOUT_SECONDS}\\b`
        ).test(text)
      )
      for (const text of capped.filter(text => !/instead of/.test(text))) {
        expect(text).toMatch(
          new RegExp(`detach.*\\b${DETACHED_REQUEST_TIMEOUT_MINUTES} minutes`)
        )
      }
    }
  )

  test.each(BLOG_POSTS)('blog post %s', file => {
    const post = readFileSync(resolve('src/content/blog', file), 'utf8')
    expect(post).not.toMatch(DENIES_BACKGROUND_JOBS)
    for (const row of post.match(/^\| Webhooks \|.*$/gm) ?? []) {
      expect(row).toContain('Microlink')
    }
  })

  test.each([
    ['firecrawl', /last four rows/, 4],
    ['scraperapi', /last two/, 2],
    ['thumio', /last three rows/, 3]
  ])('%s caption counts its closing rows', async (slug, wording, count) => {
    const { COMPARISON } = await pageOf(slug)
    expect(plainText(COMPARISON.caption)).toMatch(wording)
    const closing = COMPARISON.rows.slice(-count - 1)
    expect(closing.map(({ microlink }) => microlink !== false)).toEqual([
      true,
      ...Array(count).fill(false)
    ])
  })
})
