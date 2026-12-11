import React from 'react'
import { afterEach, describe, expect, test, vi } from 'vitest'

import LinkPreviewPage, {
  CHIP_GROUPS,
  CHIP_OPTIONS,
  CHIP_SCROLLABLE
} from '../../../src/pages/link-preview'
import { findDemoLinkById } from '../../../src/helpers/demo-links'
import { describePreviewBrowserDemo } from '../../utils/preview-browser-demo'
import { mountInFakeDom } from '../../utils/fake-dom'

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

describe('link-preview preview style chips', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  test('one segmented option per chip group', () => {
    expect(CHIP_OPTIONS.map(option => option.value)).toEqual(
      CHIP_GROUPS.map(group => group.id)
    )
    expect(CHIP_SCROLLABLE).toBe(true)
  })

  test('the preview style chips scroll inside a fade frame', async () => {
    const page = await mountInFakeDom(<LinkPreviewPage />, {
      window: {
        matchMedia: () => ({ matches: false }),
        location: { search: '', pathname: '/link-preview' },
        history: { replaceState () {} },
        addEventListener () {},
        removeEventListener () {}
      }
    })
    const group = page.all(
      node => node.attributes['aria-label'] === 'Pick a preview style'
    )[0]
    const frameChildren = group.parentNode.childNodes.filter(
      node => node.nodeType === 1
    )
    expect(frameChildren.length).toBeGreaterThan(1)
    await page.unmount()
  })
})

describePreviewBrowserDemo({
  name: '/link-preview hero',
  render: () => <LinkPreviewPage />,
  pathname: '/link-preview',
  saved: findDemoLinkById('microlink').data
})
