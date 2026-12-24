import { describe, expect, test, vi } from 'vitest'

import {
  FREE_PLAN_SCOPE,
  OFFICE_FIDELITY,
  PDF_FEATURES
} from '../../../../../src/components/pages/pdf/alternative'
import { PRO_PLAN_REQUEST_TIMEOUT_SECONDS } from '../../../../../src/helpers/plan-timeouts'
import { LONG_DOCUMENT_FAQ } from '../../../../../src/components/pages/pdf/long-document-faq'
import toPlainText from '../../../../../src/components/patterns/Faq/to-plain-text'

vi.mock('helpers/template', () => ({ template: value => value }))

const modules = import.meta.glob(
  '../../../../../src/components/pages/{pdfshift,docraptor,pdfcrowd,convertapi,gotenberg}/shared.js',
  { eager: true }
)

const SOURCES = import.meta.glob(
  [
    '../../../../../src/components/pages/{pdfshift,docraptor,pdfcrowd,convertapi,gotenberg}/shared.js',
    '../../../../../src/components/pages/pdf/alternative.js',
    '../../../../../src/pages/alternative/{pdfshift,docraptor,pdfcrowd,convertapi,gotenberg}.js'
  ],
  { eager: true, query: '?raw', import: 'default' }
)

const PDFSHIFT_UNLISTED_IDS = ['office', 'adblock', 'mcp', 'pdfa', 'merge']
const PDFSHIFT_LISTED_IDS = ['url', 'html', 'headerFooter']

const featureLabelOf = id => {
  const row = PDF_FEATURES.find(feature => feature.id === id)
  expect(row, id).toBeDefined()
  return row.feature
}

const PAGE_FIGURES = [
  ['pdfshift', ['$2.98', '3 credits', '16,666', '$50 less', '$250 less']],
  ['docraptor', ['18.8', '$601', '$90 less', '$4 less']],
  ['pdfcrowd', ['$8.84', '25,000', '$122 less', '$178 more']],
  ['convertapi', ['$7.80', '$9 more', '$74 less', '50,181']]
]

const COMPARED_PLANS = [
  ['pdfshift', 'Growth'],
  ['docraptor', 'Growth'],
  ['pdfcrowd', 'Pro'],
  ['convertapi', 'Growth']
]

const pageNamed = slug => PAGES.find(([name]) => name === slug)[1]

const PAGES = Object.entries(modules).map(([path, page]) => [
  path.split('/').at(-2),
  page
])

const officeAnswerOf = page =>
  page.FAQ_ITEMS.find(({ question }) =>
    /office|Word, Excel and PowerPoint/.test(question)
  )

describe('PDF alternative pages', () => {
  test('covers the five pages', () => {
    expect(PAGES.map(([slug]) => slug).sort()).toEqual([
      'convertapi',
      'docraptor',
      'gotenberg',
      'pdfcrowd',
      'pdfshift'
    ])
  })

  test.each(PAGES)('%s numbers every reason to switch in order', (_, page) => {
    const numbers = page.WHY_SWITCH.items.map(({ number }) => number)
    expect(numbers).toEqual(
      numbers.map((_, index) => String(index + 1).padStart(2, '0'))
    )
  })

  test.each(PAGES)('%s keeps numbers out of its honesty items', (_, page) => {
    for (const item of page.HONESTY.items) expect(item.number).toBeUndefined()
  })

  test.each(PAGES)(
    '%s states the office fidelity caveat in its office FAQ',
    (_, page) => {
      const faq = officeAnswerOf(page)
      if (faq) {
        expect(faq.text).toContain(OFFICE_FIDELITY)
        expect(toPlainText(faq.answer)).toContain(OFFICE_FIDELITY)
      }
    }
  )

  test.each(PAGES)('%s states the office fidelity caveat', (_, page) => {
    const faq = officeAnswerOf(page)
    const whyText = page.WHY_SWITCH.items
      .map(({ description }) => toPlainText(description))
      .join(' ')
    const honestyText = page.HONESTY.items
      .map(({ description }) => toPlainText(description))
      .join(' ')
    const mentions = [faq?.text, whyText, honestyText].join(' ')
    expect(mentions).toContain(OFFICE_FIDELITY)
  })

  test.each(PAGES)('%s scopes the free plan to its timeout', (_, page) => {
    const free = page.FAQ_ITEMS.find(({ text }) =>
      text.startsWith('Microlink gives you')
    )
    expect(free.text).toContain(FREE_PLAN_SCOPE)
    expect(toPlainText(free.answer)).toContain(FREE_PLAN_SCOPE)
  })

  test.each(Object.entries(SOURCES))('%s has no em dash', (_, source) => {
    expect(source).not.toContain('\u2014')
  })

  test('PDFShift shows no row its API reference does not list', () => {
    const { COMPARISON } =
      modules['../../../../../src/components/pages/pdfshift/shared.js']
    const features = COMPARISON.rows.map(({ feature }) => feature)
    for (const id of PDFSHIFT_LISTED_IDS) {
      expect(features).toContain(featureLabelOf(id))
    }
    for (const id of PDFSHIFT_UNLISTED_IDS) {
      expect(features).not.toContain(featureLabelOf(id))
    }
  })

  test.each(PAGES)(
    '%s sets no throughput figure against Microlink',
    (_, page) => {
      const pitch = [
        page.HERO.tagline,
        page.HERO.description,
        ...(page.PRICE_COMPARISON?.competitor.items ?? []),
        ...page.WHY_SWITCH.items.map(({ title }) => String(title))
      ].join(' ')
      expect(pitch).not.toMatch(
        /(per|a)\s+minute|parallel|simultaneous|at\s+once/
      )
    }
  )

  test.each(PAGES)(
    '%s states Microlink limits next to a per-minute FAQ',
    (_, page) => {
      for (const { text } of page.FAQ_ITEMS) {
        if (/per minute/.test(text)) {
          expect(text).toContain(
            'Microlink publishes no conversions-per-minute figure. Its paid plans run from 5 requests at a time'
          )
          expect(text).not.toMatch(/no rate limit/i)
          expect(text).toContain(
            `${PRO_PLAN_REQUEST_TIMEOUT_SECONDS} second timeout on paid plans`
          )
        }
      }
    }
  )

  test.each(PAGE_FIGURES)('%s shows its derived figures', (slug, figures) => {
    const page = pageNamed(slug)
    const copy = [
      page.HERO.description,
      ...page.WHY_SWITCH.items.flatMap(({ title, description }) => [
        String(title),
        toPlainText(description)
      ]),
      ...page.FAQ_ITEMS.map(({ text }) => text)
    ].join(' ')
    for (const figure of figures) expect(copy).toContain(figure)
  })

  test.each(COMPARED_PLANS)(
    '%s compares against the plan that covers its volume',
    (slug, name) => {
      const { microlink, caption } = pageNamed(slug).PRICE_COMPARISON
      expect(microlink.plan.name).toBe(name)
      expect(caption).toContain(`Microlink ${name}`)
      expect(caption).toContain(`$${microlink.plan.monthlyPrice.USD}`)
    }
  )

  test.each(['pdfshift', 'pdfcrowd', 'convertapi'])(
    '%s says in its price note who bills less at 50,000',
    slug => {
      expect(pageNamed(slug).PRICE_COMPARISON.note).toMatch(
        /(PDFShift|PDFCrowd|Business) costs \$\d+ less/
      )
    }
  )

  test.each(PAGES)(
    '%s gives the same figures in both FAQ copies',
    (_, page) => {
      const figuresOf = copy =>
        [...new Set(copy.match(/\$?\d[\d,]*(?:\.\d+)?/g))].sort()
      for (const { text, answer } of page.FAQ_ITEMS) {
        expect(figuresOf(toPlainText(answer))).toEqual(figuresOf(text))
      }
    }
  )

  test.each(PAGES)('%s carries the long document FAQ', (_, page) => {
    expect(page.FAQ_ITEMS).toContain(LONG_DOCUMENT_FAQ)
  })

  test.each(PAGES)('%s turns header and footer templates on', (_, page) => {
    for (const { text, answer } of page.FAQ_ITEMS) {
      for (const copy of [text, toPlainText(answer)]) {
        if (/headerTemplate|footerTemplate/.test(copy)) {
          expect(copy).toContain('displayHeaderFooter')
        }
      }
    }
  })
})
