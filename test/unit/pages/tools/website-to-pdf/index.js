import React from 'react'
import { describe, expect, test, vi } from 'vitest'

import Page, { Head } from '../../../../../src/pages/tools/website-to-pdf/index'
import { fullTitle } from '../../../../../src/helpers/full-title'
import { MAX_LENGTH, MIN_LENGTH } from '../../../../utils/meta-description'
import { decodeEntities } from '../../../../../src/helpers/decode-entities'
import { renderMarkup } from '../../../../utils/render-markup'

vi.mock('components/patterns/Layout', () => ({
  default: ({ children }) => children
}))
vi.mock('helpers/gtag', () => ({ trackEvent: () => {} }))
vi.mock('components/elements/Meta/Meta', () => ({
  default: props => <pre>{JSON.stringify(props)}</pre>
}))

const PAGE_URL = '/tools/website-to-pdf'
const EM_DASH = '—'
const TITLE_MAX_LENGTH = 60

const metaProps = () =>
  JSON.parse(
    decodeEntities(renderMarkup(<Head />, { url: PAGE_URL })).replace(
      /<\/?pre>/g,
      ''
    )
  )

const extensionBanner = markup => {
  const start = markup.indexOf('id="chrome-extension"')
  expect(start).toBeGreaterThan(-1)
  return markup.slice(start, markup.indexOf('</section>', start))
}

describe('/tools/website-to-pdf', () => {
  test('the title names both searches, says it is free and fits the result', () => {
    const { title, noSuffix } = metaProps()
    expect(title).toMatch(/^Website to PDF/)
    expect(title).toMatch(/Link to PDF Converter/)
    expect(title).toMatch(/Free/)
    expect(
      fullTitle({ title, name: 'Microlink', noSuffix }).length
    ).toBeLessThanOrEqual(TITLE_MAX_LENGTH)
  })

  test('the description covers HTML to PDF and fits the result', () => {
    const { description } = metaProps()
    expect(description).toMatch(/HTML to PDF/)
    expect(description.length).toBeGreaterThanOrEqual(MIN_LENGTH)
    expect(description.length).toBeLessThanOrEqual(MAX_LENGTH)
  })

  test('the questions cover HTML to PDF and whole websites, on the page and in the schema', () => {
    const markup = renderMarkup(<Page />, { url: PAGE_URL })
    const schema = metaProps().structured.find(
      node => node['@type'] === 'FAQPage'
    )
    const names = schema.mainEntity.map(({ name }) => name)
    for (const question of [
      'How do I convert HTML to PDF?',
      'Can I convert a whole website to PDF?'
    ]) {
      expect(markup).toContain(question)
      expect(names).toContain(question)
    }
  })

  test('links to the PDF API product page', () => {
    expect(renderMarkup(<Page />, { url: PAGE_URL })).toContain('href="/pdf"')
  })

  test('Chrome extension banner copy has no em dash', () => {
    const banner = extensionBanner(renderMarkup(<Page />, { url: PAGE_URL }))
    expect(banner).not.toContain(EM_DASH)
  })
})
