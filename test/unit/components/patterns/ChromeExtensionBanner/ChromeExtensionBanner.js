import React from 'react'
import { describe, expect, test, vi } from 'vitest'

import ChromeExtensionBanner, {
  ChromeExtensionBannerCompact,
  ScreenshotExtensionBanner,
  SharingDebuggerExtensionBanner
} from '../../../../../src/components/patterns/ChromeExtensionBanner/ChromeExtensionBanner'
import { renderMarkup } from '../../../../utils/render-markup'

vi.mock('helpers/gtag', () => ({ trackEvent: () => {} }))

const EM_DASH = '—'

const BANNERS = {
  ChromeExtensionBanner,
  ChromeExtensionBannerCompact,
  ScreenshotExtensionBanner,
  SharingDebuggerExtensionBanner
}

describe('Chrome extension banners', () => {
  test.each(Object.entries(BANNERS))(
    '%s default copy has no em dash',
    (_, Banner) => {
      const markup = renderMarkup(<Banner />)
      expect(markup.length).toBeGreaterThan(0)
      expect(markup).not.toContain(EM_DASH)
    }
  )
})
