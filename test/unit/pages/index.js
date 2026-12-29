import React, { act } from 'react'
import { describe, expect, test, vi } from 'vitest'

import { getFaqQuestions } from '../../../src/components/pages/home/faqs'
import HomePage, { Head } from '../../../src/pages/index'
import Html from '../../../src/html'
import toPlainText from '../../../src/components/patterns/Faq/to-plain-text'
import { colors } from '../../../src/theme'
import { mountInFakeDom } from '../../utils/fake-dom'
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

const { section } = vi.hoisted(() => ({
  section: name => ({
    default: () => <div data-section={name} />
  })
}))

vi.mock('components/pages/home/agent-hero', () => section('hero'))
vi.mock('components/pages/home/products', () => section('products'))
vi.mock('components/pages/home/cli-banner', () => section('cli-banner'))
vi.mock('components/pages/home/examples', () => section('examples'))
vi.mock('components/pages/home/analytics', () => section('analytics'))
vi.mock('components/pages/home/pricing', () => section('pricing'))
vi.mock('components/pages/home/production', () => section('production'))
vi.mock('components/pages/home/open-source', () => section('open-source'))
vi.mock('components/pages/home/faqs', async importOriginal => ({
  ...(await importOriginal()),
  ...section('faqs')
}))
vi.mock('components/pages/home/call-to-action', () => section('call-to-action'))
vi.mock('components/pages/home/gradual-blur', () => ({ default: () => null }))
vi.mock('components/elements/IntersectionObserver', () => ({
  default: ({ onView }) => onView()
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

const SECTIONS = [
  'hero',
  'products',
  'cli-banner',
  'examples',
  'analytics',
  'pricing',
  'production',
  'open-source',
  'faqs',
  'call-to-action'
]

test('the home page shows every section, in order', async () => {
  const page = await mountInFakeDom(<HomePage />, {
    window: { location: { hash: '', search: '' } }
  })
  const shown = () =>
    page
      .all(node => 'data-section' in node.attributes)
      .map(node => node.attributes['data-section'])

  await vi.waitFor(() => act(async () => expect(shown()).toEqual(SECTIONS)))
  await page.unmount()
  vi.unstubAllGlobals()
})
