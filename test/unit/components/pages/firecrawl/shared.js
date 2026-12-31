import { describe, expect, test } from 'vitest'

import {
  COMPARISON,
  DIRECT_ANSWER,
  FAQ_ITEMS,
  HONESTY,
  LIVE_MARKDOWN_URL,
  LLM_FORMAT_PLAN_CREDITS,
  PLAN,
  PRICE_COMPARISON,
  WHY_SWITCH
} from '../../../../../src/components/pages/firecrawl/shared'
import { renderMarkup } from '../../../../utils/render-markup'
import { faqText } from '../../../../utils/faq-text'

const normalize = text => text.replace(/\u00a0/g, ' ')
const plainText = node =>
  renderMarkup(node)
    .replace(/<[^>]+>/g, '')
    .replace(/\s+/g, ' ')
    .trim()
const itemText = item => normalize(item.missing ? item.text : item)
const faqAbout = topic =>
  FAQ_ITEMS.find(({ question }) => question.includes(topic))

describe('Firecrawl pricing claims', () => {
  test('does not claim 403 or 404 pages are billed while keeping rollover limits', () => {
    expect(PRICE_COMPARISON.competitor.checkedAt).toBe('2026-12-30')

    const items = PRICE_COMPARISON.competitor.items.map(itemText)
    expect(items).toContain('Unused credits don’t roll over')

    const flatPricingCard = plainText(WHY_SWITCH.items[0].description)
    expect(flatPricingCard).toContain(
      'Below Scale, unused credits expire monthly.'
    )

    const allCopy = [
      ...items,
      ...WHY_SWITCH.items.map(item => plainText(item.description)),
      ...FAQ_ITEMS.map(faqText)
    ].join('\n')

    expect(allCopy).not.toMatch(/\b401\b|\b403\b|\b404\b|\b429\b/)
  })

  test('compares Standard with the plan that covers its JSON pages', () => {
    const { microlink, competitor, note } = PRICE_COMPARISON

    expect(microlink.plan).toBe(PLAN)
    expect(PLAN.name).toBe('Pro')
    expect(LLM_FORMAT_PLAN_CREDITS).toBe(125000)
    expect(LLM_FORMAT_PLAN_CREDITS).toBeGreaterThan(competitor.quota)
    expect(competitor.items.map(itemText)).toContain(
      '25,000 pages as JSON: 125,000 credits, $139 with top‑ups'
    )
    expect(normalize(note)).toContain('covers 20,000 pages')
    expect(normalize(plainText(faqAbout('enhanced proxy').answer))).toContain(
      'With $5 top‑ups of 3,500 credits, Standard comes to $139 a month'
    )
  })

  test('says Firecrawl costs less for plain pages', () => {
    const plainPages =
      '100,000 a month fit in it at $99, and on Microlink they take Growth at $399'
    const proxyFaq = faqAbout('enhanced proxy')

    expect(normalize(PRICE_COMPARISON.note)).toContain(plainPages)
    expect(faqText(proxyFaq)).toContain(plainPages)
    expect(plainText(proxyFaq.answer).replace(/\u00a0/g, ' ')).toContain(
      plainPages
    )
    expect(normalize(HONESTY.items[0].description)).toContain(
      'Microlink Growth, the plan for that volume, is $399'
    )
  })
})

describe('Firecrawl long PDF job', () => {
  const JOB =
    'Converting 2,000 reports of 40 pages a month takes at least 80,000 Firecrawl credits, which fit its $99 Standard plan. On Microlink that is 2,000 requests, the $19 Hobby plan.'

  test('states the same cost in the reasons to switch and the FAQ', () => {
    const pdfFaq = faqAbout('convert PDFs')
    expect(normalize(plainText(WHY_SWITCH.items[1].description))).toContain(JOB)
    expect(faqText(pdfFaq)).toContain(JOB)
  })

  test('says Firecrawl reads scanned PDFs and Microlink does not', () => {
    const pdfFaq = faqAbout('convert PDFs')
    expect(faqText(pdfFaq)).toContain(
      'Firecrawl reads them with OCR, and Microlink needs a PDF with a text layer'
    )
  })

  test('the opening answer names who should stay on Firecrawl', () => {
    expect(normalize(DIRECT_ANSWER)).toContain(
      'the better pick for scanned PDFs, following links across a site, or plain pages at volume'
    )
  })

  test('lists scanned PDFs where Firecrawl is the better pick', () => {
    expect(HONESTY.items.map(item => normalize(item.title))).toContain(
      'Scanned PDFs'
    )
  })
})

describe('Firecrawl comparison rows', () => {
  const rowFor = feature =>
    COMPARISON.rows.find(row =>
      normalize(row.feature)
        .replace(/\u2011/g, '-')
        .startsWith(feature)
    )

  test.each(['One-line GET endpoint', 'PDF generation', 'Async jobs'])(
    '%s is available on both sides, with a note on the difference',
    feature => {
      const row = rowFor(feature)
      expect(row).toMatchObject({ microlink: true, firecrawl: true })
      expect(plainText(row.note)).not.toBe('')
    }
  )

  test('the caption counts the closing rows only Firecrawl has', () => {
    const firecrawlOnly = row => row.firecrawl === true && !row.microlink
    const lastShared = COMPARISON.rows.findLastIndex(row => !firecrawlOnly(row))
    expect(COMPARISON.rows.slice(lastShared + 1)).toHaveLength(2)
    expect(plainText(COMPARISON.caption)).toContain('last two rows')
  })
})

describe('Firecrawl features that shipped on both sides', () => {
  const rowOf = feature =>
    COMPARISON.rows.find(row => normalize(row.feature) === feature)
  const noteOf = feature => plainText(rowOf(feature).note)

  test('says both list the pages of a site', () => {
    expect(rowOf('Site mapping')).toMatchObject({
      microlink: true,
      firecrawl: true
    })
    const note = normalize(noteOf('Site mapping'))
    expect(note).toContain('50,000 pages per request')
    expect(note).toContain('up to 500 sitemap files')
    expect(note).toContain('the links of one page when the site has none')
    expect(note).toContain('Firecrawl lists up to 100,000 for 1 credit')
  })

  test('says what a site map still lacks on Microlink', () => {
    expect(noteOf('Site mapping')).toContain(
      'orders them by a search text, and can leave out addresses with a query string, which Microlink doesn’t'
    )
  })

  test('says both filter a search by date and site, and what only Firecrawl adds', () => {
    expect(rowOf('Web search by date and site')).toMatchObject({
      microlink: true,
      firecrawl: true
    })
    expect(noteOf('Web search by date and site')).toContain(
      'Firecrawl also sorts by date, filters research papers by date'
    )
  })

  test('names the searches that take a date, and not every surface', () => {
    expect(plainText(faqAbout('crawling, search').answer)).toContain(
      'You can limit web, news, video, and image results by date, and all but news by site too.'
    )
  })

  test('says both drop duplicated images', () => {
    expect(rowOf('Images without duplicates')).toMatchObject({
      microlink: true,
      firecrawl: true
    })
    expect(noteOf('Images without duplicates')).toContain('needs an API key')
    expect(noteOf('Images without duplicates')).toContain(
      'label the kind of each image, such as a photo'
    )
  })

  test('says both convert office files', () => {
    expect(noteOf('PDF parsing (PDF → markdown)')).toContain(
      'Both also convert docx, xlsx, and pptx files'
    )
  })

  test('never counts listing the pages as a Firecrawl win', () => {
    const limits = HONESTY.items.map(({ description }) => description)
    expect(limits.join(' ')).toContain(
      'Microlink lists the pages in the sitemap of a site'
    )
    expect([HONESTY.caption, ...limits].join(' ')).not.toMatch(/\bmaps\b/)
  })

  test('never says Microlink needs the URL list from you', () => {
    const answers = FAQ_ITEMS.map(faqText)
    const limits = HONESTY.items.map(({ description }) => description)
    expect([...answers, ...limits].join(' ')).not.toMatch(
      /bring the URL list|already know which URLs/
    )
  })

  test('says Firecrawl also has CSS rules at the base price', () => {
    expect(noteOf('Structured data extraction')).toContain(
      'Both read a page with CSS‑selector rules at the base price'
    )
    expect(faqText(faqAbout('flat per-request pricing'))).toContain(
      'Its CSS rules, emails, and phone numbers add nothing'
    )
  })

  test.each([
    'Phone numbers',
    'Data a page loads in the background',
    'Emails, links, images, text, and HTML in one request'
  ])('%s is on both sides, with a note on the difference', feature => {
    expect(noteOf(feature)).not.toBe('')
    expect(rowOf(feature)).toMatchObject({ microlink: true, firecrawl: true })
  })

  test('credits Firecrawl for the prices and checks it does have', () => {
    expect(rowOf('Prices with currency and checked values')).toMatchObject({
      microlink: true,
      firecrawl: 'Partial'
    })
  })

  test('says a prompt has no equivalent on Microlink', () => {
    expect(faqText(faqAbout('scrape formats'))).toContain(
      'The json format with a prompt has no equivalent'
    )
  })
})

describe('Firecrawl live demo', () => {
  test('links an absolute target, which the API requires', () => {
    const target = new URL(LIVE_MARKDOWN_URL).pathname.slice(1)
    expect(target).toBe('https://www.firecrawl.dev')
  })
})
