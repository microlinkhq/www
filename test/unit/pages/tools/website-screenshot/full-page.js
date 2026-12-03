import React from 'react'
import { afterEach, describe, expect, test, vi } from 'vitest'

import { SCREENSHOT_EXTENSION_URL } from '../../../../../src/components/patterns/ChromeExtensionBanner/ChromeExtensionBanner'
import FullPagePage, {
  Head
} from '../../../../../src/pages/tools/website-screenshot/full-page'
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

const PAGE_URL = '/tools/website-screenshot/full-page'
const CHROME_QUESTION = 'How do I take a full page screenshot in Chrome?'
const CONTACT_QUESTION = 'Any question or issue?'
const EM_DASH = '—'
const TITLE_MAX_LENGTH = 60
const DESCRIPTION_MAX_LENGTH = 160

const decode = text =>
  text
    .replace(/&quot;/g, '"')
    .replace(/&#x27;/g, "'")
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, '&')

const textOf = html =>
  decode(html.replace(/<[^>]+>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim()

const metaProps = () => {
  renderMarkup(<Head />, { url: PAGE_URL })
  return globalThis.__metaProps
}

const faqSchema = () =>
  metaProps().structured.find(node => node['@type'] === 'FAQPage')

const pageMarkup = () => renderMarkup(<FullPagePage />, { url: PAGE_URL })

const faqSection = markup => {
  const start = markup.indexOf('id="faq"')
  expect(start).toBeGreaterThan(-1)
  return markup.slice(start, markup.indexOf('</section>', start))
}

const visibleQuestions = markup =>
  [...faqSection(markup).matchAll(/<h3[^>]*>(.*?)<\/h3>/gs)].map(([, inner]) =>
    textOf(inner)
  )

const headingText = markup => textOf(markup.match(/<h1[^>]*>(.*?)<\/h1>/s)[1])

afterEach(() => {
  delete globalThis.__metaProps
})

describe('full page screenshot tool', () => {
  test('title repeats the H1 so search engines keep it as written', () => {
    const { title } = metaProps()
    const [headline, subline] = title.split(': ')
    const h1 = headingText(pageMarkup()).toLowerCase()
    expect(h1).toContain(headline.toLowerCase())
    expect(h1).toContain(subline.toLowerCase())
  })

  test('title and description fit the search result snippet', () => {
    const { title, description } = metaProps()
    expect(title.length).toBeLessThanOrEqual(TITLE_MAX_LENGTH)
    expect(description.length).toBeLessThanOrEqual(DESCRIPTION_MAX_LENGTH)
  })

  test('FAQ schema lists every visible question except the contact one', () => {
    const schemaNames = faqSchema().mainEntity.map(({ name }) => name)
    const rendered = visibleQuestions(pageMarkup())
    expect(rendered).toContain(CONTACT_QUESTION)
    expect(schemaNames).toEqual(rendered.filter(q => q !== CONTACT_QUESTION))
  })

  test('FAQ schema answers the Chrome question with the DevTools command', () => {
    const chrome = faqSchema().mainEntity.find(
      ({ name }) => name === CHROME_QUESTION
    )
    expect(chrome.acceptedAnswer.text).toContain('Capture full size screenshot')
  })

  test('FAQ links to the Chrome Web Store without passing ranking', () => {
    const storeLinks = [
      ...faqSection(pageMarkup()).matchAll(/<a [^>]*>/g)
    ].filter(([tag]) => tag.includes(SCREENSHOT_EXTENSION_URL))
    expect(storeLinks).toHaveLength(1)
    expect(storeLinks[0][0]).toMatch(/rel="[^"]*\bnofollow\b/)
  })

  test('FAQ schema answers are plain text', () => {
    for (const { acceptedAnswer } of faqSchema().mainEntity) {
      expect(acceptedAnswer.text.length).toBeGreaterThan(0)
      expect(acceptedAnswer.text).not.toMatch(/[<>]|\[object/)
    }
  })

  test('no em dash reaches the page, its head or its schema', () => {
    const { title, description, structured } = metaProps()
    expect(textOf(pageMarkup())).not.toContain(EM_DASH)
    expect(`${title} ${description}`).not.toContain(EM_DASH)
    expect(JSON.stringify(structured)).not.toContain(EM_DASH)
  })
})
