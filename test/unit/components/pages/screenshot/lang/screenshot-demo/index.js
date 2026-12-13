import React from 'react'
import { vi } from 'vitest'

import ScreenshotDemo from '../../../../../../../src/components/pages/screenshot/lang/screenshot-demo'
import { AGENT_TASK } from '../../../../../../../src/helpers/agent-prompt'
import { describeAddressBarDemo } from '../../../../../../utils/address-bar-demo'

vi.mock('helpers/api-fetch', () => ({
  fetchApi: (...args) => globalThis.__fetchApi(...args)
}))
vi.mock('helpers/gtag', () => ({ trackEvent: () => {} }))
vi.mock('components/pages/screenshot/hero/intro', () => ({
  HeroIntro: () => null
}))

describeAddressBarDemo({
  name: 'Screenshot language demo',
  render: () => <ScreenshotDemo />,
  savedUrl: 'https://apple.com',
  savedAsset: 'https://cdn.microlink.io/www/apple.png',
  result: { screenshot: { url: 'https://example.com/result.png' } },
  abortsOnUnmount: true,
  assetErrors: true,
  promptTask: AGENT_TASK.screenshot
})
