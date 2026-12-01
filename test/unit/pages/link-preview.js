import React from 'react'
import { expect, test, vi } from 'vitest'

import LinkPreviewPage from '../../../src/pages/link-preview'
import { renderMarkup } from '../../utils/render-markup'

vi.mock('helpers/template', () => ({ template: code => code }))
vi.mock('components/hook/use-healthcheck', () => ({
  useHealthcheck: () => ({ meta: { avg_pretty: '1s', p95_pretty: '2s' } })
}))
vi.mock('components/hook/use-oss-total-stars', () => ({
  useOssTotalStars: () => 0
}))
vi.mock('components/patterns/Caption/Caption', async importOriginal => {
  const { compileCssProp } = await import('../../utils/compile-css-prop')
  return compileCssProp(await importOriginal())
})
vi.mock('helpers/demo-links', () => ({
  demoLinks: [],
  findDemoLinkByVariations: () => undefined
}))
vi.mock('components/patterns/Clients', () => ({ Clients: () => null }))
vi.mock('components/patterns/FetchProvider', () => ({
  default: ({ children }) =>
    children({ status: 'initial', doFetch: () => {}, data: null })
}))
vi.mock('components/patterns/Layout', () => ({
  default: ({ children }) => children
}))

const LANGUAGES = [
  'CLI',
  'cURL',
  'JavaScript',
  'Python',
  'Ruby',
  'PHP',
  'Golang'
]

test('/link-preview has its code examples before the demo has any data', () => {
  const markup = renderMarkup(<LinkPreviewPage />, { url: '/link-preview' })
  const text = markup.replace(/<!--.*?-->/g, '')
  for (const language of LANGUAGES) {
    expect(text).toContain(`${language} Microlink API example`)
  }
  expect(text).toContain('https://github.com')
})
