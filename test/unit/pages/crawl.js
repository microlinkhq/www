import React from 'react'
import { Webhook } from 'standardwebhooks'
import { describe, expect, test, vi } from 'vitest'

import {
  CHECKED_AT,
  COMPARISON
} from '../../../src/components/pages/crawl/comparison'
import {
  crawlCostOf,
  EXAMPLE_REQUESTS,
  PlanRows,
  WEBHOOK_REQUESTS
} from '../../../src/components/pages/crawl/cost'
import {
  CRAWL_EXAMPLE,
  WEBHOOK_CHECK,
  WEBHOOK_REQUEST
} from '../../../src/components/pages/crawl/example'
import {
  FAQ_ITEMS,
  LIMITS,
  META,
  OUTPUTS
} from '../../../src/components/pages/crawl/shared'
import { CurrencyContext } from '../../../src/components/hook/use-currency'
import { HONESTY as CLOUDFLARE_HONESTY } from '../../../src/components/pages/cloudflare/shared'
import { COMPARISON as FIRECRAWL_COMPARISON } from '../../../src/components/pages/firecrawl/shared'
import { FREE_PLAN_REQUESTS_PER_DAY } from '../../../src/helpers/free-tier'
import {
  CACHE_TTL_MAX,
  DEFAULT_TTL_HOURS
} from '../../../src/helpers/plan-timeouts'
import { INDIA_PLAN, PLANS } from '../../../src/helpers/pro-plans'
import { INDIA_REGION } from '../../../src/helpers/region'
import CrawlPage, { Head } from '../../../src/pages/crawl'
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
const html = renderMarkup(<CrawlPage />)
const text = plain(textOf(html).replaceAll('&#x27;', "'"))
const planCalled = name => PLANS.find(plan => plan.name === name)

const API_KEY = 'MyApiKey'
const AsyncFunction = Object.getPrototypeOf(async () => {}).constructor

const deliver = async body => {
  const readDelivery = await new AsyncFunction(
    'Webhook',
    'process',
    WEBHOOK_CHECK.replace(/^import .*\n/, '').replace(
      'export const readDelivery =',
      'return'
    )
  )(Webhook, { env: { MICROLINK_API_KEY: API_KEY } })
  const rawBody = JSON.stringify(body)
  const id = 'msg_1'
  const sentAt = new Date()
  return readDelivery(rawBody, {
    'webhook-id': id,
    'webhook-timestamp': String(Math.floor(sentAt.getTime() / 1000)),
    'webhook-signature': new Webhook(API_KEY, { format: 'raw' }).sign(
      id,
      sentAt,
      rawBody
    )
  })
}

describe('/crawl', () => {
  test('is about crawling a website, in its title and its heading', () => {
    expect(META.title).toMatch(/^Website Crawler API/)
    expect(textOf(html.match(/<h1[^>]*>(.*?)<\/h1>/s)[1])).toMatch(
      /^Crawl a website/
    )
  })

  test('has a description that fits a search result', () => {
    expect(META.description.length).toBeLessThanOrEqual(160)
  })

  test('publishes its questions as structured data', () => {
    const head = renderMarkup(<Head />)
    FAQ_ITEMS.forEach(({ question }) => expect(head).toContain(question))
  })

  test('the recorded answer is the answer to the request beside it', () => {
    const { request, response } = CRAWL_EXAMPLE
    const { crawl } = response.data
    const prefix = request.url + request.crawl.include.replace('*', '')
    expect(crawl.pages).toHaveLength(request.crawl.limit)
    expect(crawl.completed + crawl.failed).toBe(crawl.total)
    crawl.pages.forEach(({ url, data }) => {
      expect(url.startsWith(prefix)).toBe(true)
      expect(data).toHaveProperty('markdown')
    })
  })

  test('the webhook request starts another crawl of the same pages', () => {
    const { crawl, url } = CRAWL_EXAMPLE.request
    expect(WEBHOOK_REQUEST).toContain(`url=${url}`)
    expect(WEBHOOK_REQUEST).toContain(`crawl.include=${crawl.include}`)
    expect(WEBHOOK_REQUEST).toMatch(/crawl\.limit=\d+/)
    expect(WEBHOOK_REQUEST).not.toContain(`crawl.limit=${crawl.limit} `)
    expect(WEBHOOK_REQUEST).toContain('detach.webhook=https://')
  })

  test('the webhook example keeps the cursor of the pages that did not fit', () => {
    expect(WEBHOOK_CHECK).toContain('cursor')
    expect(text).toContain('about 8 MB of pages')
  })

  test('the webhook example reads a signed delivery of the pages', async () => {
    const { pages, cursor } = CRAWL_EXAMPLE.response.data.crawl
    expect(await deliver(CRAWL_EXAMPLE.response)).toEqual({ pages, cursor })
  })

  test('the webhook example reports a delivery of a failed crawl', async () => {
    const body = {
      status: 'fail',
      code: 'EFATAL',
      data: { url: CRAWL_EXAMPLE.request.url }
    }
    expect(await deliver(body)).toEqual({ error: 'EFATAL' })
  })

  test('offers a free crawl that leaves a request to start and one to read', () => {
    const pages = FREE_PLAN_REQUESTS_PER_DAY - 2
    expect(text).toContain(`a crawl of ${pages} pages and read it once`)
    expect(text).toContain(`A crawl of ${pages} pages a day`)
  })

  test('does not say that Microlink takes no prompt', () => {
    const rows = JSON.stringify(COMPARISON.rows)
    const cloudflare = JSON.stringify(CLOUDFLARE_HONESTY.items)
    expect(rows).not.toContain('prompt')
    expect(cloudflare).not.toMatch(/no\s+prompt/)
  })

  test('says how long pages are kept, and that they can expire before the quota is back', () => {
    expect(text).toContain(`${DEFAULT_TTL_HOURS} hours, or your ttl`)
    expect(text).toContain(
      `set ttl with an API key in the first call to keep them longer, up to ${CACHE_TTL_MAX}`
    )
    expect(text).toContain(`${DEFAULT_TTL_HOURS} hours after a crawl ends`)
    const { text: answer } = FAQ_ITEMS.find(({ question }) =>
      question.includes('run out of requests')
    )
    expect(answer).toContain(`expire ${DEFAULT_TTL_HOURS} hours after it ends`)
    expect(answer).toContain('you pay for it again')
  })

  test('compares no prices with other products', () => {
    const head = renderMarkup(<Head />)
    const comparison = JSON.stringify(
      COMPARISON.rows.map(({ feature, ...cells }) => [feature, cells])
    )
    const priceWords = /credit|cheap|costs? (less|more)|price|charge|free/i
    expect(comparison).not.toMatch(priceWords)
    expect(COMPARISON.caption).not.toMatch(priceWords)
    expect(`${text} ${head}`).not.toMatch(/credits?\b(?! card)|cheap/i)
  })

  test('counts the start, the pages and the checks', () => {
    expect(EXAMPLE_REQUESTS).toBe(54)
    expect(WEBHOOK_REQUESTS).toBe(51)
  })

  test('prices a crawl from the plans of the pricing page', () => {
    expect(crawlCostOf(planCalled('Hobby'), 'USD')).toEqual({
      price: '0.51',
      perMonth: 37
    })
    expect(crawlCostOf(planCalled('Pro'), 'EUR')).toEqual({
      price: '0.21',
      perMonth: 462
    })
    PLANS.forEach(plan => {
      expect(text).toContain(`${plan.name}, $${plan.monthlyPrice.USD}`)
      expect(text).toContain(`$${crawlCostOf(plan, 'USD').price}`)
    })
  })

  test('prices the India plan for the visitors who are offered it', () => {
    const rowsIn = region => {
      const currency = ['USD', region]
      return textOf(
        renderMarkup(
          <CurrencyContext.Provider value={currency}>
            <table>
              <tbody>
                <PlanRows />
              </tbody>
            </table>
          </CurrencyContext.Provider>
        )
      )
    }
    const india = `${INDIA_PLAN.name}, $${INDIA_PLAN.monthlyPrice.USD}`
    expect(rowsIn(INDIA_REGION)).toContain(india)
    expect(rowsIn(INDIA_REGION)).toContain('$0.22')
    expect(rowsIn(undefined)).not.toContain(india)
  })

  test('labels every number of a plan, so a phone can show it without the header', () => {
    const section = html.slice(html.indexOf('id="cost"'))
    const costCells = section
      .slice(0, section.indexOf('</table>'))
      .match(/<td[^>]*>/g)
    expect(costCells).toHaveLength(PLANS.length * 3)
    costCells.forEach(cell => expect(cell).toContain('data-label="'))
  })

  test('renders every output, limit and comparison row', () => {
    const titles = [...OUTPUTS.items, ...LIMITS.items].map(({ title }) => title)
    const features = COMPARISON.rows.map(({ feature }) => feature)
    titles.concat(features).forEach(name => expect(text).toContain(name))
  })

  test('says that following links is a choice, wherever it says how pages are found', () => {
    const { title, description } = LIMITS.items.find(({ title }) =>
      title.includes('follow links')
    )
    const { microlink, note } = COMPARISON.rows.find(({ feature }) =>
      feature.includes('finds the pages')
    )
    expect(title).toContain('unless you ask')
    expect(description).toContain('Set depth to follow links too')
    expect(description).toContain('from where it starts')
    expect(microlink).toBe('Sitemap and links')
    expect(note).toContain('when you set a depth')
    expect(text).toContain('from 1 to 5 away')
    expect(text).toContain('under the page you send')
    expect(html).toContain('/docs/api/parameters/crawl#depth')
  })

  test('dates the comparison and says where the other side does more', () => {
    expect(CHECKED_AT).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    const wins = COMPARISON.rows.filter(
      ({ microlink, firecrawl }) => firecrawl === true && microlink === false
    )
    expect(wins.length).toBeGreaterThan(0)
  })

  test('agrees with the Firecrawl page on who can crawl', () => {
    const row = FIRECRAWL_COMPARISON.rows.find(({ href }) => href === '/crawl')
    expect(row).toMatchObject({ microlink: true, firecrawl: true })
  })

  test('has no em dash', () => {
    expect(text).not.toContain('—')
  })
})
