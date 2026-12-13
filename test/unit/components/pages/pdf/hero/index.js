import React from 'react'
import { vi } from 'vitest'

import { Hero } from '../../../../../../src/components/pages/pdf/hero'
import { AGENT_TASK } from '../../../../../../src/helpers/agent-prompt'
import { FIRST_URL } from '../../../../../../src/components/pages/pdf/shared'
import { describeAddressBarDemo } from '../../../../../utils/address-bar-demo'

vi.mock('helpers/api-fetch', () => ({
  fetchApi: (...args) => globalThis.__fetchApi(...args)
}))
vi.mock('helpers/gtag', () => ({ trackEvent: () => {} }))
vi.mock('components/pages/pdf/hero/intro', () => ({ HeroIntro: () => null }))
vi.mock('components/elements/PdfViewer/PdfViewer', () => ({
  default: ({ src, onLoad }) => <div data-pdf-src={src} onLoad={onLoad} />
}))

describeAddressBarDemo({
  name: 'PDF hero',
  render: () => <Hero onRequestTiming={() => {}} />,
  savedUrl: 'https://rauchg.com/2014/7-principles-of-rich-web-applications',
  savedAsset: 'https://cdn.microlink.io/pdf/rauchg.pdf',
  result: { pdf: { url: 'https://example.com/result.pdf' } },
  scaledUrls: [FIRST_URL, 'https://nav.al/david-deutsch'],
  abortsOnUnmount: true,
  optionToggles: [
    { name: 'landscape', query: ['pdf.landscape', 'true'] },
    { name: 'adblock', query: ['adblock', 'false'] }
  ],
  promptTask: AGENT_TASK.pdf
})
