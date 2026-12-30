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
      const { source, total, pages, cursor, errors } = await list(options)
      const paths = pages.map(({ url }) => new URL(url).pathname)

      expect(source).toBe('sitemap')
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
      const { source, errors } = await list({ url, sitemap: true })
      expect(source).toBe('sitemap')
      expect(errors).toEqual([
        { url, code: 'ESTATUS', message: 'The sitemap answered 404' }
      ])
    },
    TEST_TIMEOUT
  )

  test(
    'a site with no sitemap says that its pages are links',
    async () => {
      const { source, pages } = await list({
        url: 'https://toscrape.com',
        sitemap: { subdomains: true }
      })
      expect(source).toBe('links')
      expect(pages.length).toBeGreaterThan(0)
    },
    TEST_TIMEOUT
  )

  test(
    'following the cursor lists every page once',
    async () => {
      const [first] = parameterExamples()
      const listUrls = async sitemap => {
        const answer = await list({ ...first, sitemap })
        expect(answer.errors).toEqual([])
        return {
          urls: answer.pages.map(({ url }) => url),
          cursor: answer.cursor
        }
      }
      const whole = { ...first.sitemap, limit: 50_000 }

      const before = await listUrls(whole)
      const urls = []
      let cursor
      do {
        const page = await listUrls({
          ...first.sitemap,
          ...(cursor && { cursor })
        })
        urls.push(...page.urls)
        ;({ cursor } = page)
      } while (cursor)
      const after = await listUrls(whole)

      const stayed = before.urls.filter(url => after.urls.includes(url))
      expect(stayed.length).toBeGreaterThan(first.sitemap.limit)
      expect(urls).toEqual(expect.arrayContaining(stayed))
      expect(new Set(urls).size).toBe(urls.length)
    },
    TEST_TIMEOUT
  )
})
