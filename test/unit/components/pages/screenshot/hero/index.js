import React from 'react'
import { vi } from 'vitest'

import { Hero } from '../../../../../../src/components/pages/screenshot/hero'
import { describeAddressBarDemo } from '../../../../../utils/address-bar-demo'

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
