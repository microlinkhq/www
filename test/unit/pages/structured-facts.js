import React from 'react'
import { describe, expect, test, vi } from 'vitest'

import { Head as CliHead } from '../../../src/pages/integrations/cli'
import { Head as ScreenshotHead } from '../../../src/pages/screenshot'
import { CLI_VERSION } from '../../../src/components/pages/cli/shared'
import { DEFAULT_PLAN, PLANS } from '../../../src/helpers/pro-plans'
import { OFFER_CURRENCY } from '../../../src/helpers/schema-org'
import { STRUCTURED_DATA } from '../../../src/helpers/search-landing'
import { STRUCTURED as PDFSHIFT } from '../../../src/components/pages/pdfshift/shared'
import { STRUCTURED as SERPAPI } from '../../../src/components/pages/serpapi/shared'
import { renderMarkup } from '../../utils/render-markup'

vi.mock('styles/main.scss', () => ({}))
vi.mock('components/elements/Meta/Meta', () => ({
  default: ({ structured }) => {
    globalThis.__structured = structured
    return null
  }
}))

const schemaOf = (structured, type) =>
  [structured].flat().find(schema => schema['@type'] === type)

const headSchema = (Head, type) => {
  renderMarkup(<Head />)
  return schemaOf(globalThis.__structured, type)
}

describe('JSON-LD facts', () => {
  test('the CLI version and URL match the page', () => {
    const cli = headSchema(CliHead, 'SoftwareApplication')
    expect(cli.softwareVersion).toBe(CLI_VERSION)
    expect(cli.url).toBe('https://microlink.io/integrations/cli')
  })

  test('the search offer counts the plans on sale', () => {
    const { offers } = schemaOf(STRUCTURED_DATA, 'SoftwareApplication')
    expect(offers.offerCount).toBe(PLANS.length)
  })

  test('a paid offer keeps its price in that currency', () => {
    expect(schemaOf(SERPAPI, 'WebPage').mainEntity.offers).toMatchObject({
      price: String(DEFAULT_PLAN.monthlyPrice[OFFER_CURRENCY]),
      priceCurrency: OFFER_CURRENCY
    })
  })

  test('free offers are in the currency of the pricing page', () => {
    expect(OFFER_CURRENCY).toBe('EUR')
    renderMarkup(<ScreenshotHead />)
    const graph = globalThis.__structured['@graph']
    expect(schemaOf(graph, 'SoftwareApplication').offers.priceCurrency).toBe(
      OFFER_CURRENCY
    )
    expect(schemaOf(PDFSHIFT, 'WebPage').mainEntity.offers.priceCurrency).toBe(
      OFFER_CURRENCY
    )
  })
})
