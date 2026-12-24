import React from 'react'
import { describe, expect, test, vi } from 'vitest'

import * as pricing from '../../../src/pages/pricing'
import * as screenshot from '../../../src/pages/tools/website-screenshot'
import * as animated from '../../../src/pages/tools/website-screenshot/animated'
import * as bulk from '../../../src/pages/tools/website-screenshot/bulk'
import * as fullPage from '../../../src/pages/tools/website-screenshot/full-page'
import * as mobile from '../../../src/pages/tools/website-screenshot/mobile'
import * as pdf from '../../../src/pages/tools/website-to-pdf'
import * as pdfBulk from '../../../src/pages/tools/website-to-pdf/bulk'
import * as markdown from '../../../src/pages/tools/url-to-markdown'
import { headingsOf } from '../../utils/headings'
import { renderMarkup } from '../../utils/render-markup'

vi.mock('styles/main.scss', () => ({}))
vi.mock('helpers/template', () => ({ template: code => code }))
vi.mock('components/hook/use-oss-total-stars', () => ({
  useOssTotalStars: () => 0
}))
vi.mock('components/patterns/Layout', () => ({
  default: ({ children }) => children
}))
vi.mock('components/elements/Meta/Meta', () => ({
  default: ({ structured }) => {
    globalThis.__structured = structured
    return null
  }
}))

const ENTITIES = { '&#x27;': "'", '&quot;': '"', '&amp;': '&' }

const squash = text =>
  text
    .replace(/<[^>]+>/g, '')
    .replace(/&#x27;|&quot;|&amp;/g, entity => ENTITIES[entity])
    .replace(/\s+/g, '')

const PAGES = [
  ['/pricing', pricing],
  ['/tools/website-screenshot', screenshot],
  ['/tools/website-screenshot/animated', animated],
  ['/tools/website-screenshot/bulk', bulk],
  ['/tools/website-screenshot/full-page', fullPage],
  ['/tools/website-screenshot/mobile', mobile],
  ['/tools/website-to-pdf', pdf],
  ['/tools/website-to-pdf/bulk', pdfBulk],
  ['/tools/url-to-markdown', markdown]
]

const CONTACT = /(Anyquestions?orissues?|Otherquestions)\?/
const NOTHING_OR_CONTACT = new RegExp(`^(${CONTACT.source}.*)?$`)

describe.each(PAGES)('%s FAQ', (url, { default: Page, Head }) => {
  const faqOfPage = () => {
    const [section] = renderMarkup(<Page />, { url }).match(
      /<section id="faq"[\s\S]*?<\/section>/
    )
    return section
  }

  const questionsInSchema = () => {
    renderMarkup(<Head />, { url })
    return [globalThis.__structured]
      .flat()
      .find(schema => schema['@type'] === 'FAQPage').mainEntity
  }

  test('the schema repeats each whole answer as the page words it', () => {
    const page = squash(faqOfPage())
    const schema = squash(
      questionsInSchema()
        .map(({ name, acceptedAnswer }) => name + acceptedAnswer.text)
        .join('')
    )
    const start = page.indexOf(schema)
    expect(start).toBeGreaterThan(-1)
    expect(page.slice(start + schema.length)).toMatch(NOTHING_OR_CONTACT)
  })

  test('the schema lists every question but the contact one', () => {
    const page = squash(faqOfPage())
    const names = questionsInSchema().map(({ name }) => name)
    const shown = headingsOf(faqOfPage())
      .map(({ text }) => squash(text))
      .filter(text => text.endsWith('?'))
    expect(shown.filter(question => !CONTACT.test(question))).toHaveLength(
      names.length
    )
    for (const name of names) expect(page).toContain(squash(name))
  })
})

test('every page that derives its FAQ schema is compared here', () => {
  const deriving = Object.entries(
    import.meta.glob('../../../src/pages/**/*.js', {
      eager: true,
      query: '?raw',
      import: 'default'
    })
  )
    .filter(([, source]) => source.includes('faqStructured('))
    .map(([path]) =>
      path.replace('../../../src/pages', '').replace(/(\/index)?\.js$/, '')
    )
  const compared = PAGES.map(([url]) => url).filter(url => url !== '/pricing')
  expect(deriving.sort()).toEqual(compared.sort())
})
