import { describe, expect, test, vi } from 'vitest'

import React from 'react'

import { extensionStructured } from '../../../src/components/patterns/ExtensionStory/structured'
import { Head as PdfBulkHead } from '../../../src/pages/tools/website-to-pdf/bulk'
import { Head as PdfHead } from '../../../src/pages/tools/website-to-pdf'
import { ORGANIZATION } from '../../../src/helpers/schema-org'
import { ORGANIZATION_SCHEMA } from '../../../src/components/pages/home/organization-schema'
import { renderMarkup } from '../../utils/render-markup'

vi.mock('components/patterns/Layout', () => ({
  default: ({ children }) => children
}))
vi.mock('helpers/gtag', () => ({ trackEvent: () => {} }))
vi.mock('components/elements/Meta/Meta', () => ({
  default: ({ structured }) => {
    globalThis.__structured = structured
    return null
  }
}))

const COMPANY = {
  ...ORGANIZATION,
  '@id': ORGANIZATION_SCHEMA['@id']
}

const providerOf = Head => {
  renderMarkup(<Head />)
  return [globalThis.__structured]
    .flat()
    .map(({ provider }) => provider)
    .find(Boolean)
}

describe('pages that name the company use the id the home page describes', () => {
  test.each([
    ['website to PDF', PdfHead],
    ['bulk website to PDF', PdfBulkHead]
  ])('%s', (_, Head) => {
    expect(providerOf(Head)).toEqual(COMPANY)
  })

  test('a browser extension', () => {
    const extension = { fullName: 'Example', href: '/extensions/example' }
    expect(extensionStructured({ extension }).provider).toEqual(COMPANY)
  })
})
