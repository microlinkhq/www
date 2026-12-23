import React from 'react'
import { describe, expect, test, vi } from 'vitest'

import { getFaqQuestions } from '../../../src/components/pages/home/faqs'
import { Head } from '../../../src/pages/index'
import Html from '../../../src/html'
import toPlainText from '../../../src/components/patterns/Faq/to-plain-text'
import { colors } from '../../../src/theme'
import { renderMarkup } from '../../utils/render-markup'

const SITE = {
  description: 'What the site says it does',
  siteUrl: 'https://microlink.io',
  name: 'Microlink'
}

vi.mock('components/hook/use-site-meta', () => ({
  useSiteMetadata: () => SITE
}))

vi.mock('components/patterns/Layout', () => ({
  default: ({ children }) => children
}))

const schemas = [
  ...renderMarkup(<Head />).matchAll(
    /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g
  )
].map(([, json]) =>
  JSON.parse(
    json
      .replace(/&quot;/g, '"')
      .replace(/&#x27;/g, "'")
      .replace(/&amp;/g, '&')
  )
)
const schemaOf = type => schemas.find(schema => schema['@type'] === type)

describe('the structured data of the home page', () => {
  test('describes the app with the site description', () => {
    expect(schemaOf('SoftwareApplication').description).toBe(SITE.description)
  })

  test('answers every question the page shows, as plain text', () => {
    const answered = schemaOf('FAQPage').mainEntity.map(
      ({ name, acceptedAnswer }) => [name, acceptedAnswer.text]
    )
    expect(answered.length).toBeGreaterThan(5)
    expect(answered).toEqual(
      getFaqQuestions().map(({ question, answer }) => [
        question,
        toPlainText(answer)
      ])
    )
    for (const [, text] of answered) expect(text).not.toMatch(/[<>]|^$/)
  })
})

test('the browser bar has the color of the page', () => {
  expect(renderMarkup(<Html body='' />)).toContain(
    `<meta name="theme-color" content="${colors.white}"/>`
  )
})
