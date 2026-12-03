import React from 'react'
import { afterEach, describe, expect, test, vi } from 'vitest'

import * as index from '../../../../src/pages/extensions/index'
import * as sharingDebugger from '../../../../src/pages/extensions/chrome/sharing-debugger'
import * as websitePdf from '../../../../src/pages/extensions/chrome/website-pdf'
import * as websiteScreenshot from '../../../../src/pages/extensions/chrome/website-screenshot'
import { EXTENSIONS } from '../../../../src/components/patterns/ExtensionStory/extensions'
import { renderMarkup } from '../../../utils/render-markup'

vi.mock('components/patterns/Layout', () => ({
  default: ({ children }) => children
}))
vi.mock('helpers/gtag', () => ({ trackEvent: () => {} }))
vi.mock('components/elements/Meta/Meta', () => ({
  default: props => {
    globalThis.__metaProps = props
    return null
  }
}))

const EM_DASH = '—'

const PAGES = [
  ['/extensions', index],
  ['/extensions/chrome/sharing-debugger', sharingDebugger],
  ['/extensions/chrome/website-pdf', websitePdf],
  ['/extensions/chrome/website-screenshot', websiteScreenshot]
]

const metaOf = (url, Head) => {
  renderMarkup(<Head />, { url })
  return globalThis.__metaProps
}

afterEach(() => {
  delete globalThis.__metaProps
})

describe.each(PAGES)('%s copy', (url, { default: Page, Head }) => {
  test('page text and attributes have no em dash', () => {
    expect(renderMarkup(<Page />, { url })).not.toContain(EM_DASH)
  })

  test('title, description and schema have no em dash', () => {
    const { title, description, structured } = metaOf(url, Head)
    expect(`${title} ${description}`).not.toContain(EM_DASH)
    expect(JSON.stringify(structured ?? null)).not.toContain(EM_DASH)
  })
})

test('extension registry copy has no em dash', () => {
  expect(JSON.stringify(EXTENSIONS)).not.toContain(EM_DASH)
})

test('pending review line has no em dash', async () => {
  vi.resetModules()
  vi.doMock('components/patterns/ExtensionStory', async importOriginal => {
    const original = await importOriginal()
    return {
      ...original,
      EXTENSIONS: original.EXTENSIONS.map(({ storeUrl, ...pending }) => pending)
    }
  })
  try {
    const { default: Page } = await import(
      '../../../../src/pages/extensions/index'
    )
    const markup = renderMarkup(<Page />, { url: '/extensions' })
    expect(markup).toContain('is pending review')
    expect(markup).not.toContain(EM_DASH)
  } finally {
    vi.doUnmock('components/patterns/ExtensionStory')
  }
})
