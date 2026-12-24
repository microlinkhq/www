import { readdirSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { createElement, isValidElement } from 'react'
import { describe, expect, test } from 'vitest'

import { ALTERNATIVES } from '../../../../../src/helpers/alternatives'
import {
  DETACHED_REQUEST_TIMEOUT_MINUTES,
  PRO_PLAN_REQUEST_TIMEOUT_SECONDS
} from '../../../../../src/helpers/plan-timeouts'
import { renderMarkup } from '../../../../utils/render-markup'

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

const STATES_PRO_TIMEOUT = new RegExp(
  `\\b${PRO_PLAN_REQUEST_TIMEOUT_SECONDS} second timeout|\\bPro at ${PRO_PLAN_REQUEST_TIMEOUT_SECONDS}\\b`
)
const STATES_DETACH_BUDGET = new RegExp(
  `detach.*\\b${DETACHED_REQUEST_TIMEOUT_MINUTES} minutes`
)

const CLAIMS_BACKGROUND_DELIVERY = /webhook|callback|async (jobs|delivery)/i

const plainText = node =>
  renderMarkup(node)
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;|\u00a0/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

const copyIn = value => {
  if (typeof value === 'string' || isValidElement(value)) {
    return [plainText(value)]
  }
  if (value === null || typeof value !== 'object') return []
  return Object.values(value).flatMap(copyIn)
}

const backgroundRowsOf = ({ COMPARISON }) =>
  COMPARISON.rows.filter(({ feature }) =>
    BACKGROUND_ROW.test(plainText(feature))
  )

describe('alternative pages say Microlink runs background jobs', () => {
  test.each([
    'Microlink is synchronous.',
    'Microlink answers every request synchronously.',
    'Microlink does not have native async workflows.',
    'Microlink does not expose native async delivery.',
    'It has no webhooks.',
    'There is no job queue.',
    'No merging or webhooks.',
    'No PDF/A or webhook options.',
    'You own the queue.',
    'Microlink leaves the queue to you.'
  ])('reads "%s" as a denial', sentence => {
    expect(sentence).toMatch(DENIES_BACKGROUND_JOBS)
  })

  test.each([
    'Async jobs',
    'Webhooks',
    'Prefetch with callback',
    'Background capture'
  ])('reads "%s" as a background jobs row', feature => {
    expect(feature).toMatch(BACKGROUND_ROW)
  })

  test.each([
    'Competitor wins on webhooks.',
    'Competitor wins on callbacks.',
    'Competitor wins on async jobs.',
    'Competitor wins on async delivery.'
  ])('reads "%s" as a background delivery claim', claim => {
    expect(claim).toMatch(CLAIMS_BACKGROUND_DELIVERY)
  })

  test.each([
    'Each request has a 90 second timeout.',
    'The free plan stops at 30 seconds and Pro at 90.'
  ])('reads "%s" as stating the request timeout', sentence => {
    expect(sentence).toMatch(STATES_PRO_TIMEOUT)
    expect(sentence).not.toMatch(STATES_DETACH_BUDGET)
  })

  test('asks for detach next to the longer budget', () => {
    expect('A queued run gets 5 minutes.').not.toMatch(STATES_DETACH_BUDGET)
  })

  test('scans copy nested in exports and split by markup', () => {
    const copy = copyIn({
      items: [
        {
          answer: createElement(
            'p',
            null,
            'Microlink is ',
            createElement('b', null, 'synchronous')
          )
        }
      ],
      empty: null
    })
    expect(copy).toEqual(['Microlink is synchronous'])
  })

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
    const copy = copyIn({ ...page })

    for (const row of backgroundRowsOf(page)) {
      const competitorKey = page.COMPARISON.competitorKey ?? slug
      expect(row).toMatchObject({ microlink: true, [competitorKey]: true })
      expect(plainText(row.note)).not.toBe('')
    }

    expect(copy.filter(text => DENIES_BACKGROUND_JOBS.test(text))).toEqual([])
    const competitorWins = [
      page.HONESTY?.caption,
      ...(page.HONESTY?.items ?? []).map(({ title }) => title)
    ].map(plainText)
    expect(
      competitorWins.filter(text => CLAIMS_BACKGROUND_DELIVERY.test(text))
    ).toEqual([])
  })

  test.each(SLUGS)(
    '%s states the detach budget next to the request timeout',
    async slug => {
      const capped = copyIn({ ...(await pageOf(slug)) }).filter(text =>
        STATES_PRO_TIMEOUT.test(text)
      )
      for (const text of capped) {
        expect(text).toMatch(STATES_DETACH_BUDGET)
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
