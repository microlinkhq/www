import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, test } from 'vitest'
import {
  PER_THOUSAND,
  PRICES_CHECKED,
  PRICE_ROWS,
  SAME_VOLUME
} from '../../../../../src/components/pages/blog/best-url-to-markdown-apis-for-llms'

const POST = fs.readFileSync(
  path.resolve(
    __dirname,
    '../../../../../src/content/blog/best-url-to-markdown-apis-for-llms.md'
  ),
  'utf8'
)

const ALTERNATIVES = ['firecrawl', 'context-dev', 'jina-reader', 'cloudflare']

describe('best URL to Markdown APIs post', () => {
  test('sorts every per-page plan by price per 1,000', () => {
    expect(
      PRICE_ROWS.map(({ key, perThousand }) => [key, perThousand])
    ).toEqual([
      ['crawl4aiPlain', '$0.10'],
      ['crawl4aiBrowser', '$0.80'],
      ['contextdevPro', '$0.90'],
      ['firecrawl', '$0.99'],
      ['microlink', '$1.07'],
      ['contextdev', '$1.50']
    ])
  })

  test('says Microlink is not the cheapest, and names who is', () => {
    expect(POST).toContain('It is not the cheapest option here.')
    expect(POST).toContain(
      'is Crawl4AI Cloud, at {PER_THOUSAND.crawl4aiPlain} for a plain page'
    )
    expect(Object.keys(PER_THOUSAND)[0]).toBe('crawl4aiPlain')
    expect(POST).not.toMatch(/lowest[^.]*Microlink/)
  })

  test('computes what each plan costs at the Microlink Pro volume', () => {
    expect(SAME_VOLUME).toEqual({
      pages: '46,000',
      crawl4aiPlain: '$10',
      crawl4aiBrowser: '$37',
      microlink: '$49',
      contextdev: '$82',
      firecrawl: '$99'
    })
  })

  test('dates the prices from the oldest check', () => {
    expect(PRICES_CHECKED).toBe('December 2026')
  })

  test.each(ALTERNATIVES)('links to the %s comparison page', slug => {
    expect(POST).toContain(`(/alternative/${slug})`)
  })

  test('says it is a vendor comparison without a benchmark', () => {
    expect(POST).toContain("read this as a vendor's comparison")
    expect(POST).toContain('We did not benchmark speed or output quality')
    expect(POST).not.toContain('—')
  })

  test('says where Microlink falls short', () => {
    expect(POST).toContain('it converts the whole page by default')
    expect(POST).toContain('It does not crawl or read scanned PDFs')
  })

  test('uses the exact free plan phrase', () => {
    expect(POST).toContain(
      '{FREE_PLAN_REQUESTS_PER_DAY} requests/day, renews daily, no credit card'
    )
  })
})
