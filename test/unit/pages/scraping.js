import React from 'react'
import { describe, expect, test, vi } from 'vitest'

import { LIVE_EXAMPLES } from '../../../src/components/pages/scraping/examples'
import {
  FAQ_ITEMS,
  LIMITS,
  META,
  OUTPUTS,
  TYPES
} from '../../../src/components/pages/scraping/shared'
import { getVertical } from '../../../src/components/patterns/UseCaseStory/use-cases'
import { PRODUCTS } from '../../../src/data/products'
import ScrapingPage, { Head } from '../../../src/pages/scraping'
import { renderMarkup, textOf } from '../../utils/render-markup'

vi.mock('components/hook/use-oss-total-stars', () => ({
  useOssTotalStars: () => 1000
}))
vi.mock('components/patterns/Layout', () => ({
  default: ({ children }) => <main>{children}</main>
}))
vi.mock('components/elements/Meta/Meta', () => ({
  default: props => (
    <script dangerouslySetInnerHTML={{ __html: JSON.stringify(props) }} />
  )
}))

const plain = text => text.replaceAll('\u00a0', ' ')
const html = renderMarkup(<ScrapingPage />)
const text = plain(textOf(html).replaceAll('&#x27;', "'"))

describe('/scraping', () => {
  test('is about the web scraping API, in its title and its heading', () => {
    expect(META.title).toMatch(/^Web Scraping API/)
    expect(textOf(html.match(/<h1[^>]*>(.*?)<\/h1>/s)[1])).toMatch(
      /^Web scraping API/
    )
  })

  test('lists every live-checked example, and opens on the first', () => {
    const tabs = html.match(/id="examples-switcher-tab-\d+"/g)
    expect(tabs).toHaveLength(LIVE_EXAMPLES.length)
    LIVE_EXAMPLES.forEach(({ title, description }) => {
      expect(text).toContain(title)
      expect(text).toContain(description)
    })
    expect(text).toContain(LIVE_EXAMPLES[0].request.url)
  })

  test('has a description that fits a search result', () => {
    expect(META.description.length).toBeLessThanOrEqual(160)
  })

  test('is where the product menu and the use cases lead', () => {
    expect(PRODUCTS.extract.href).toBe('/scraping')
    expect(getVertical('scraping').productHref).toBe('/scraping')
  })

  test.each(['waitForSelector', 'click', 'scroll', 'network'])(
    'has an example of %s',
    option => {
      expect(LIVE_EXAMPLES.some(({ request }) => option in request)).toBe(true)
    }
  )

  test('waits for the content before it scrolls', () => {
    LIVE_EXAMPLES.filter(({ request }) => request.scroll).forEach(
      ({ id, request }) => {
        expect(request.waitForSelector, id).toBeTruthy()
      }
    )
  })

  test('names the API key only where the example needs one', () => {
    LIVE_EXAMPLES.forEach(({ id, description, request }) => {
      expect(description.includes('API key'), id).toBe('apiKey' in request)
    })
  })

  test('explains every type', () => {
    expect(TYPES.rows.map(({ type }) => type)).toEqual([
      'number',
      'price',
      'phone',
      'email',
      'enum',
      'range',
      'pattern'
    ])
  })

  test.each(OUTPUTS.items)('links to the $title page', ({ href }) => {
    expect(html).toContain(`href="${href}"`)
  })

  test.each([
    'website-to-json',
    'product-prices',
    'tables-and-lists',
    'javascript-rendered-pages',
    'page-api-data',
    'load-more-and-pagination'
  ])('links to the %s use case', slug => {
    expect(html).toContain(`href="/use-cases/scraping/${slug}"`)
  })

  test('says what it does not do, and that a call is one request', () => {
    LIMITS.items.forEach(({ title }) => expect(text).toContain(title))
    expect(html).toContain('/docs/api/parameters/crawl#depth')
    expect(text).toContain('follow links unless you crawl')
    expect(text).toContain('Each call is one request, whatever it returns')
  })

  test('answers every question it lists', () => {
    FAQ_ITEMS.forEach(({ question }) => expect(text).toContain(question))
  })

  test('describes itself to search engines at its own address', () => {
    const { structured } = JSON.parse(
      renderMarkup(<Head />).match(/>(.*)<\/script>/)[1]
    )
    const schema = JSON.stringify(structured)
    expect(schema).toContain('https://microlink.io/scraping')
    expect(schema).not.toContain('/features/scraping')
  })
})
