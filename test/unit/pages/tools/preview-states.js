import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import FullPagePage from '../../../../src/pages/tools/website-screenshot/full-page'
import PdfPage from '../../../../src/pages/tools/website-to-pdf'
import ScreenshotPage from '../../../../src/pages/tools/website-screenshot'
import { mountToolPage, storage } from '../../../utils/tool-page'

vi.mock('@tippyjs/react', () => ({ default: ({ children }) => children }))
vi.mock('components/patterns/Layout', () => ({
  default: ({ children }) => children
}))
vi.mock('helpers/is-ssr', () => ({
  get isSSR () {
    return typeof window === 'undefined'
  }
}))
vi.mock('components/hook/use-local-storage', async importOriginal => {
  const { importLocalStorageHook } = await import('../../../utils/tool-page')
  return importLocalStorageHook(importOriginal)
})
vi.mock('components/hook/use-query-state', () => ({
  useQueryState: () => [{}, () => {}]
}))
vi.mock('helpers/gtag', () => ({ trackEvent: () => {} }))
vi.mock('helpers/microlink', () => ({
  default: { request: (...args) => globalThis.__request(...args) }
}))
vi.mock('components/patterns/ApiError/ToolError', () => ({
  ToolError: ({ source }) => <div data-error-source={source}>failed</div>
}))

describe('tool preview states', () => {
  let page

  const textOfPage = () => page.all(node => node.nodeName === 'SECTION')

  const shows = text =>
    textOfPage().some(node => node.textContent.includes(text))

  beforeEach(() => {
    storage.clear()
    vi.stubGlobal(
      '__request',
      vi.fn(async () => {
        throw new Error('boom')
      })
    )
  })

  afterEach(async () => {
    await page.unmount()
    vi.unstubAllGlobals()
  })

  test.each([
    [
      'website screenshot',
      ScreenshotPage,
      'Enter a URL and click Generate',
      'Your screenshot will appear here'
    ],
    [
      'full page screenshot',
      FullPagePage,
      'Enter a URL and click Generate Screenshot',
      'Your full page screenshot will appear here'
    ],
    [
      'website to PDF',
      PdfPage,
      'Enter a URL and click Generate',
      'Your PDF will appear here'
    ]
  ])('%s says what to do before a capture', async (_, Page, text, subtext) => {
    page = await mountToolPage(Page)
    expect(shows(text)).toBe(true)
    expect(shows(subtext)).toBe(true)
  })

  test('website to PDF credits its own sign-up source on a failure', async () => {
    page = await mountToolPage(PdfPage)
    await page.type(page.byId('pdf-url'), 'https://example.com')
    await page.click(page.button('Generate'))
    const [error] = page.all(node => 'data-error-source' in node.attributes)
    expect(error.attributes['data-error-source']).toBe('website-to-pdf')
  })
})
