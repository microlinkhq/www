import React from 'react'
import { vi } from 'vitest'

import LinkPreviewPage from '../../../src/pages/link-preview'
import { findDemoLinkById } from '../../../src/helpers/demo-links'
import { describePreviewBrowserDemo } from '../../utils/preview-browser-demo'

vi.mock('components/patterns/Layout', () => ({
  default: ({ children }) => children
}))
vi.mock('helpers/api-fetch', () => ({
  fetchApi: (...args) => globalThis.__fetchApi(...args)
}))
vi.mock('helpers/microlink', async importOriginal => ({
  default: {
    ...(await importOriginal()).default,
    request: (...args) => globalThis.__microlinkRequest(...args)
  }
}))
vi.mock('helpers/gtag', () => ({
  trackEvent: (...args) => globalThis.__trackEvent(...args)
}))
vi.mock('@microlink/react', () => ({
  default: ({ url, setData }) => (
    <div data-card-url={url} data-card-title={setData?.title} />
  )
}))
vi.mock('components/patterns/Clients', () => ({ Clients: () => null }))
vi.mock('components/patterns/OpenSource', () => ({
  default: () => null,
  getRepoStars: () => 0
}))
vi.mock('components/patterns/Features/Features', () => ({
  default: () => null
}))
vi.mock('components/patterns/Plans/Plans', () => ({ default: () => null }))
vi.mock('components/patterns/Faq/Faq', () => ({ default: () => null }))
vi.mock('components/patterns/ToolPlayground', () => ({
  ToolPlayground: () => null
}))
vi.mock('components/hook/use-healthcheck', () => ({
  useHealthcheck: () => ({ meta: { p95_pretty: '1s', avg_pretty: '1s' } })
}))

describePreviewBrowserDemo({
  name: '/link-preview hero',
  render: () => <LinkPreviewPage />,
  pathname: '/link-preview',
  saved: findDemoLinkById('microlink').data
})
