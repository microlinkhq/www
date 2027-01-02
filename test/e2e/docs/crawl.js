import { setTimeout } from 'node:timers/promises'
import { describe, expect, test } from 'vitest'

import { flattenObject } from '../../../src/helpers/mql-code'
import { crawlAnswer, crawlExamples } from '../../utils/crawl-docs'
import { API_KEY } from '../../utils/live-examples'

const CRAWL_TIMEOUT = 180_000
const TWO_DAYS = 2 * 24 * 60 * 60 * 1000

const ask = options => {
  const url = new URL('https://pro.microlink.io')
  Object.entries(flattenObject(options)).forEach(([key, value]) =>
    url.searchParams.set(key, value)
  )
  return fetch(url, { headers: { 'x-api-key': API_KEY } })
}

const untilEnded = async options => {
  const response = await ask(options)
  if (response.status !== 202) return response
  await setTimeout(Number(response.headers.get('retry-after')) * 1000)
  return untilEnded(options)
}

describe.skipIf(!API_KEY)('the crawl examples on the live API', () => {
  test(
    'the first one ends with the pages it asks for',
    async () => {
      const [example] = crawlExamples()
      const response = await untilEnded(example)
      const { data, message } = await response.json()
      expect(response.status, message).toBe(200)

      const fields = Object.keys(crawlAnswer('success'))
      expect(Object.keys(data.crawl).toSorted()).toEqual(fields.toSorted())

      const { total, completed, failed, stopped, pages, cursor } = data.crawl
      expect({ total, completed, failed, stopped, cursor }).toEqual({
        total: example.crawl.limit,
        completed: example.crawl.limit,
        failed: 0,
        stopped: null,
        cursor: null
      })
      expect(pages).toHaveLength(completed)
      for (const { url, statusCode, data, error } of pages) {
        expect(new URL(url).pathname).toMatch(/^\/docs\/guides\/pdf\//)
        expect(statusCode).toBe(200)
        expect(data.markdown).toMatch(/\S/)
        expect(error).toBeNull()
      }
    },
    CRAWL_TIMEOUT
  )

  test(
    'the one with a depth reaches a page that only a listed page links to',
    async () => {
      const example = crawlExamples().find(({ crawl }) => crawl.depth)
      const response = await untilEnded(example)
      const { data, message } = await response.json()
      expect(response.status, message).toBe(200)

      const { pages, total, stopped, truncated, endedAt } = data.crawl
      const paths = pages.map(({ url }) => new URL(url).pathname)
      expect(paths[0]).toBe('/')
      expect(paths).toContain('/catalogue/page-2.html')
      expect(paths).toContain('/catalogue/page-3.html')
      expect(paths).not.toContain('/catalogue/page-4.html')
      expect(pages).toHaveLength(total)
      expect({ stopped, truncated }).toEqual({
        stopped: null,
        truncated: false
      })
      expect(endedAt).toEqual(expect.any(String))
      for (const { data } of pages) expect(data.markdown).toMatch(/\S/)
    },
    CRAWL_TIMEOUT
  )

  test(
    'the one with a ttl is kept that long after its end, and a read does not move the date',
    async () => {
      const example = crawlExamples().find(({ ttl }) => ttl)
      const response = await untilEnded(example)
      const { data, message } = await response.json()
      expect(response.status, message).toBe(200)

      const { endedAt, expiresAt } = data.crawl
      expect(example.ttl).toBe('2d')
      expect(Date.parse(expiresAt) - Date.parse(endedAt)).toBe(TWO_DAYS)

      const again = await (await ask(example)).json()
      expect(again.data.crawl.expiresAt).toBe(expiresAt)
    },
    CRAWL_TIMEOUT
  )

  test('a depth over 5 is rejected', async () => {
    const response = await ask({
      url: 'https://books.toscrape.com',
      crawl: { limit: 1, depth: 6 }
    })
    const body = await response.json()
    expect(response.status).toBe(400)
    expect(body.code).toBe('EINVALQUERY')
    expect(JSON.stringify(body)).toContain('must be a whole number from 1 to 5')
  })

  test('a crawl without a limit is rejected', async () => {
    const response = await ask({
      url: 'https://microlink.io',
      'crawl.include': '/docs/guides/pdf/*'
    })
    expect(response.status).toBe(400)
    expect((await response.json()).code).toBe('EINVALQUERY')
  })
})
