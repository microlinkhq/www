import React from 'react'
import { describe, expect, test, vi } from 'vitest'

import Page from '../../../../../src/pages/tools/website-screenshot/mobile'
import { renderMarkup } from '../../../../utils/render-markup'

vi.mock('components/patterns/Layout', () => ({
  default: ({ children }) => children
}))
vi.mock('helpers/gtag', () => ({ trackEvent: () => {} }))

const PAGE_URL = '/tools/website-screenshot/mobile'
const EM_DASH = '—'

const extensionBanner = markup => {
  const start = markup.indexOf('id="chrome-extension"')
  expect(start).toBeGreaterThan(-1)
  return markup.slice(start, markup.indexOf('</section>', start))
}

describe('/tools/website-screenshot/mobile', () => {
  test('Chrome extension banner copy has no em dash', () => {
    const banner = extensionBanner(renderMarkup(<Page />, { url: PAGE_URL }))
    expect(banner).not.toContain(EM_DASH)
  })
})
