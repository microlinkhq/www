import React from 'react'
import { afterEach, describe, expect, test, vi } from 'vitest'

import Page, { Head } from '../../../../../src/pages/tools/website-to-pdf/index'
import { MAX_URLS } from '../../../../../src/components/patterns/Tools/bulk/url-list'
import { fullTitle } from '../../../../../src/helpers/full-title'
import { MAX_LENGTH, MIN_LENGTH } from '../../../../utils/meta-description'
import { renderMarkup } from '../../../../utils/render-markup'

vi.mock('components/patterns/Layout', () => ({
  default: ({ children }) => children
}))
vi.mock('helpers/gtag', () => ({ trackEvent: () => {} }))
vi.mock('components/elements/Meta/Meta', () => ({
  default: props => {
    globalThis.__metaProps = props
    return null
  }
}))

const PAGE_URL = '/tools/website-to-pdf'
const EM_DASH = '—'
const TITLE_MAX_LENGTH = 60
const SITE_NAME = 'Microlink'
const HTML_QUESTION = 'How do I convert HTML to PDF?'
const WHOLE_WEBSITE_QUESTION = 'Can I convert a whole website to PDF?'

const metaProps = () => {
  renderMarkup(<Head />, { url: PAGE_URL })
  return globalThis.__metaProps
}

const pageMarkup = () => renderMarkup(<Page />, { url: PAGE_URL })

const answerTo = question => {
  const markup = pageMarkup()
  const start = markup.indexOf(question, markup.indexOf('id="faq"'))
  expect(start).toBeGreaterThan(-1)
  return markup.slice(start, markup.indexOf('<h3', start))
}

const extensionBanner = markup => {
  const start = markup.indexOf('id="chrome-extension"')
  expect(start).toBeGreaterThan(-1)
  return markup.slice(start, markup.indexOf('</section>', start))
}

afterEach(() => {
  delete globalThis.__metaProps
})

describe('/tools/website-to-pdf', () => {
  test('the heading names the search', () => {
    expect(pageMarkup()).toMatch(/<h1[^>]*>Website to PDF converter<\/h1>/)
  })

  test('the title names both searches, says it is free and fits the result', () => {
    const title = fullTitle({ ...metaProps(), name: SITE_NAME })
    expect(title).toMatch(/^Website to PDF/)
    expect(title).toMatch(/Link to PDF Converter/)
    expect(title).toMatch(/Free/)
    expect(title).toMatch(/ - Microlink$/)
    expect(title.length).toBeLessThanOrEqual(TITLE_MAX_LENGTH)
  })

  test('the description covers HTML to PDF and fits the result', () => {
    const { description } = metaProps()
    expect(description).toMatch(/HTML to PDF/)
    expect(description.length).toBeGreaterThanOrEqual(MIN_LENGTH)
    expect(description.length).toBeLessThanOrEqual(MAX_LENGTH)
  })

  test.each([HTML_QUESTION, WHOLE_WEBSITE_QUESTION])(
    'the schema includes the question: %s',
    question => {
      const { mainEntity } = metaProps().structured.find(
        node => node['@type'] === 'FAQPage'
      )
      expect(mainEntity.map(({ name }) => name)).toContain(question)
    }
  )

  test('the HTML to PDF answer links to the PDF API', () => {
    expect(answerTo(HTML_QUESTION)).toContain('href="/pdf"')
  })

  test('the whole website answer links both tools and states the bulk limit', () => {
    const answer = answerTo(WHOLE_WEBSITE_QUESTION)
    expect(answer).toContain('href="/tools/sitemap"')
    expect(answer).toContain('href="/tools/website-to-pdf/bulk"')
    expect(answer).toContain(`up to ${MAX_URLS}\u00a0URLs`)
  })

  test('Chrome extension banner copy has no em dash', () => {
    const banner = extensionBanner(pageMarkup())
    expect(banner).not.toContain(EM_DASH)
  })
})
