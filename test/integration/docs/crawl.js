import { describe, expect, test } from 'vitest'

import { flattenObject, mqlCode } from '../../../src/helpers/mql-code'
import { DEFAULT_TTL_HOURS } from '../../../src/helpers/plan-timeouts'
import { CRAWL_PAGE, crawlAnswer, crawlExamples } from '../../utils/crawl-docs'
import { codeFences, read } from '../../utils/mql-examples'

const LANGUAGES = ['cURL', 'JavaScript', 'Python', 'Ruby', 'PHP', 'Golang']

const OPTIONS = [
  'limit',
  'depth',
  'include',
  'exclude',
  'pageSize',
  'cursor',
  'start'
]

const HOUR = 60 * 60 * 1000

const page = read(CRAWL_PAGE)

const codesIn = pattern =>
  Array.from(page.matchAll(pattern), ([, code]) => code)

describe('the crawl parameter page', () => {
  test('the response format page says a crawl is pending too', () => {
    const format = read('src/content/docs/api/basics/format.md')
    expect(format).toContain('or a [crawl](/docs/api/parameters/crawl) is')
    expect(format).toContain('how far it is in `data.crawl`')
  })

  test('has a section for each option', () => {
    const sections = page
      .split('\n## Options\n')[1]
      .split('\n## ')[0]
      .matchAll(/^### (\w+)$/gm)
    expect(Array.from(sections, ([, name]) => name)).toEqual(OPTIONS)
  })

  test('follows links in one example, as deep as the API takes', () => {
    const depths = crawlExamples().flatMap(({ crawl }) => crawl.depth ?? [])
    expect(depths).toEqual([2])
    expect(page).toContain('must be a whole number from 1 to 5')
  })

  test.each([
    'it follows only links to that page and the ones under it',
    'or when the crawl [stopped](#when-a-crawl-stops) before it followed them all',
    'The page at `url` comes first',
    'A sitemap file as the `url` is not a page',
    'set [depth](#depth) to 2 or more',
    'a `depth` of 1 reaches only the links of the page at `url`',
    "A missing sitemap then doesn't set `truncated`",
    'without `include` the crawl would reach its `limit` before it got to the third page'
  ])('says about a depth that %s', sentence => {
    expect(page).toContain(sentence)
  })

  test.each(LANGUAGES)('%s sends every option of each example', language => {
    expect(crawlExamples()).not.toHaveLength(0)
    for (const { url, ...options } of crawlExamples()) {
      const snippet = decodeURIComponent(mqlCode(url, options)[language])
      for (const [name, value] of Object.entries(flattenObject(options))) {
        expect(snippet).toContain(name.split('.').at(-1))
        if (value !== true) expect(snippet).toContain(String(value))
      }
    }
  })

  test('every request it shows has a limit', () => {
    const byHand = codeFences(page).filter(code =>
      /https:\/\/(?:api|pro)\.microlink\.io/.test(code)
    )
    expect(byHand).toHaveLength(2)
    byHand.forEach(code => expect(code).toContain('crawl.limit'))
    crawlExamples().forEach(({ crawl }) =>
      expect(crawl.limit).toBeGreaterThan(0)
    )
  })

  test('the requests written by hand send only options that exist', () => {
    const sent = codeFences(page).flatMap(code =>
      Array.from(code.matchAll(/crawl\.(\w+)["=]/g), ([, name]) => name)
    )
    expect(sent).not.toHaveLength(0)
    expect(OPTIONS).toEqual(expect.arrayContaining(sent))
  })

  test('the counts of the final answer add up, and those of a running one do not', () => {
    const ended = crawlAnswer('success')
    const running = crawlAnswer('pending')
    expect(ended.completed + ended.failed).toBe(ended.total)
    expect(running.completed + running.failed).toBeLessThan(running.total)
    expect(running.total).toBe(ended.total)
  })

  test('a crawl is kept for its ttl, with the limits that come from constants', () => {
    const kept = page.split('### How long pages are kept')[1].split('\n### ')[0]
    expect(kept).toContain('{DEFAULT_TTL_HOURS} hours')
    expect(kept).toContain('{CACHE_TTL_MAX}')
    expect(kept).toContain('{LONGEST_KEPT_CRAWL} after the crawl started')
    expect(kept).toContain('(/docs/api/basics/error-codes#einvalttl)')
    expect(kept.match(/\b\d+ days\b/g)).toEqual(['2 days'])
  })

  test('the example with a ttl is not a crawl that another example started', () => {
    const examples = crawlExamples()
    const [kept, ...rest] = examples.filter(({ ttl }) => ttl)
    const others = examples.filter(({ ttl }) => !ttl)
    expect(kept.ttl).toBe('2d')
    expect(rest).toEqual([])
    expect(others.map(({ crawl }) => crawl)).not.toContainEqual(kept.crawl)
  })

  test('the final answer expires a default ttl after its end', () => {
    const { endedAt, expiresAt } = crawlAnswer('success')
    expect(Date.parse(expiresAt) - Date.parse(endedAt)).toBe(
      DEFAULT_TTL_HOURS * HOUR
    )
  })

  test.each([
    ['parameter', page.split('### cursor')[1].split('\n### ')[0]],
    [
      'error codes',
      read('src/content/docs/api/basics/error-codes.md')
        .split('## ECRAWLNOTFOUND')[1]
        .split('\n## ')[0]
    ]
  ])(
    'the %s page says that a cursor reads only its own crawl',
    (name, text) => {
      expect(text).toMatch(/same crawl ran again/)
    }
  )

  test('every field of an answer is explained', () => {
    const { pages, ...ended } = crawlAnswer('success')
    const fields = { ...ended, ...crawlAnswer('pending'), pages, ...pages[0] }
    const explained = page.match(/^ *- `.*?:/gm).join()
    Object.keys(fields).forEach(field =>
      expect(explained).toContain(`\`${field}\``)
    )
  })

  test('a page it shows has data or an error, never both', () => {
    const { pages } = crawlAnswer('success')
    pages.forEach(({ data, error }) =>
      expect([data, error].filter(Boolean)).toHaveLength(1)
    )
    const urls = pages.map(({ url }) => url)
    expect(urls).toEqual(urls.toSorted())
  })

  test('the error of the page it shows is in its table', () => {
    const [failed] = crawlAnswer('success').pages.filter(({ error }) => error)
    expect(codesIn(/^\| [`[](E\w+)[`\]]/gm)).toContain(failed.error.code)
  })
})

describe('the other pages that take a depth', () => {
  const sdk = read('src/content/docs/sdk/methods/crawl.md')
  const mcp = read('src/content/docs/api/getting-started/mcp.md')

  test.each(OPTIONS.filter(option => option !== 'cursor'))(
    'the SDK page lists the `%s` option',
    option => {
      expect(sdk.split('\n## Options\n')[1]).toMatch(
        new RegExp(`^- \`${option}\` `, 'm')
      )
    }
  )

  test.each([
    ['SDK', sdk],
    ['parameter', page]
  ])('the %s page says that its example needs an API key', (name, content) => {
    expect(content).toContain('Use an API key for this one')
  })

  test('the SDK page says that a sitemap file does not come first', () => {
    expect(sdk).toContain('unless it is a sitemap file')
  })

  test.each([
    ['SDK', sdk, '2.4.0'],
    ['MCP', mcp, '4.4.0']
  ])(
    'the %s page says the range, the version and what a site with no sitemap needs',
    (name, content, version) => {
      expect(content).toMatch(/from 1 to 5, (?:when|to follow)/)
      expect(content).toContain(`needs version ${version} or later`)
      expect(content).toMatch(/set (?:it to )?2 or more/)
      expect(content).toContain('(/docs/api/parameters/crawl#depth)')
    }
  )
})
