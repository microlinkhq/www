import { describe, expect, test } from 'vitest'

import { parameterExamples } from '../../utils/sitemap-docs'
import { API_KEY, TEST_TIMEOUT, run } from '../../utils/live-examples'

const list = async options => {
  const { status, data, message } = await run(options)
  expect(status, message).toBe('success')
  return data.sitemap
}

const matchesAny = (patterns, pathname) =>
  [patterns]
    .flat()
    .some(pattern =>
      pattern.endsWith('*')
        ? pathname.startsWith(pattern.slice(0, -1))
        : pathname === pattern
    )

describe.skipIf(!API_KEY)('the sitemap examples on the live API', () => {
  test.each(parameterExamples())(
    '$sitemap lists the pages it asks for',
    async options => {
      const { include = '/*', exclude = [], limit = 10_000 } = options.sitemap
      const { total, pages, cursor, errors } = await list(options)
      const paths = pages.map(({ url }) => new URL(url).pathname)

      expect(errors).toEqual([])
      expect(pages.length).toBeGreaterThan(0)
      expect(pages.length).toBeLessThanOrEqual(limit)
      expect(paths.filter(path => !matchesAny(include, path))).toEqual([])
      expect(paths.filter(path => matchesAny(exclude, path))).toEqual([])
      expect(total).toBeGreaterThanOrEqual(pages.length)
      expect(cursor === null || typeof cursor === 'string').toBe(true)
    },
    TEST_TIMEOUT
  )

  test(
    'an unread sitemap says why with a code',
    async () => {
      const url = 'https://microlink.io/sitemap-that-is-not-there.xml'
      const { errors } = await list({ url, sitemap: true })
      expect(errors).toEqual([
        { url, code: 'ESTATUS', message: 'The sitemap answered 404' }
      ])
    },
    TEST_TIMEOUT
  )

  test(
    'following the cursor lists every page once',
    async () => {
      const [first] = parameterExamples()
      const urls = []
      const totals = []
      let cursor
      do {
        const answer = await list({
          ...first,
          sitemap: { ...first.sitemap, ...(cursor && { cursor }) }
        })
        urls.push(...answer.pages.map(({ url }) => url))
        totals.push(answer.total)
        ;({ cursor } = answer)
      } while (cursor)
      expect(new Set(urls).size).toBe(urls.length)
      expect(urls.length).toBeGreaterThanOrEqual(Math.min(...totals))
      expect(urls.length).toBeLessThanOrEqual(Math.max(...totals))
    },
    TEST_TIMEOUT
  )
})
