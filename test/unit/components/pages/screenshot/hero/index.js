import React from 'react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import { Hero } from '../../../../../../src/components/pages/screenshot/hero'
import { describeAddressBarDemo } from '../../../../../utils/address-bar-demo'
import { stubApiRequests } from '../../../../../utils/api-requests'
import { mountInFakeDom } from '../../../../../utils/fake-dom'
import { setOption } from '../../../../../utils/option-toggles'

vi.mock('helpers/api-fetch', () => ({
  fetchApi: (...args) => globalThis.__fetchApi(...args)
}))
vi.mock('helpers/gtag', () => ({ trackEvent: () => {} }))
vi.mock('components/pages/screenshot/hero/intro', () => ({
  HeroIntro: () => null
}))

describeAddressBarDemo({
  name: 'Screenshot hero',
  render: () => <Hero onRequestTiming={() => {}} />,
  savedUrl: 'https://apple.com',
  savedAsset: 'https://cdn.microlink.io/www/apple.png',
  result: { screenshot: { url: 'https://example.com/result.png' } },
  abortsOnUnmount: true,
  assetErrors: true,
  optionToggles: [
    { name: 'fullPage', query: ['screenshot.fullPage', 'true'] },
    { name: 'darkMode', query: ['colorScheme', 'dark'] },
    { name: 'adblock', query: ['adblock', 'false'] }
  ]
})

describe('Screenshot hero full page option', () => {
  let page

  const fullPageRegion = () =>
    page.all(node => node.attributes['aria-label'] === 'Full page screenshot')

  beforeEach(async () => {
    vi.useFakeTimers()
    stubApiRequests()
    page = await mountInFakeDom(<Hero onRequestTiming={() => {}} />, {
      window: { matchMedia: () => ({ matches: false }) }
    })
  })

  afterEach(async () => {
    await page.unmount()
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  test('turns the viewport into a scrollable region and back', async () => {
    expect(fullPageRegion()).toHaveLength(0)
    await setOption(page, 'fullPage', true)
    expect(fullPageRegion()).toHaveLength(1)
    await setOption(page, 'fullPage', false)
    expect(fullPageRegion()).toHaveLength(0)
  })
})
