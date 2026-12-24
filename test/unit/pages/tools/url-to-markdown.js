import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import MarkdownPage from '../../../../src/pages/tools/url-to-markdown'
import { mountToolPage, storage } from '../../../utils/tool-page'

vi.mock('@tippyjs/react', () => ({ default: ({ children }) => children }))
vi.mock('components/patterns/Layout', () => ({
  default: ({ children }) => children
}))
vi.mock('components/hook/use-local-storage', async importOriginal => {
  const { importLocalStorageHook } = await import('../../../utils/tool-page')
  return importLocalStorageHook(importOriginal)
})
vi.mock('helpers/gtag', () => ({ trackEvent: () => {} }))
vi.mock('helpers/microlink', () => ({
  default: { request: (...args) => globalThis.__request(...args) }
}))

const MARKDOWN = 'A paragraph only the answer has.'

describe('URL to markdown tool', () => {
  let page

  const resultPanes = () =>
    page
      .all(node => node.nodeName === 'PRE' && node.textContent === MARKDOWN)
      .map(node => node.textContent)

  beforeEach(() => {
    storage.clear()
    vi.stubGlobal(
      '__request',
      vi.fn(async () => ({
        response: { headers: new Map() },
        data: { markdown: MARKDOWN }
      }))
    )
  })

  afterEach(async () => {
    await page.unmount()
    vi.unstubAllGlobals()
  })

  test('shows the markdown of the converted page', async () => {
    page = await mountToolPage(MarkdownPage)
    expect(resultPanes()).toEqual([])
    await page.type(page.byId('md-url'), 'https://example.com')
    await page.click(page.button('Convert'))
    expect(resultPanes()).toEqual([MARKDOWN])
  })

  test.each([
    ['confirms a copy', async () => {}, true],
    [
      'confirms nothing when the browser refuses the copy',
      async () => {
        throw new Error('denied')
      },
      false
    ]
  ])('%s', async (_, writeText, confirms) => {
    vi.stubGlobal('navigator', { clipboard: { writeText } })
    page = await mountToolPage(MarkdownPage)
    await page.type(page.byId('md-url'), 'https://example.com')
    await page.click(page.button('Convert'))
    await page.click(page.button('Copy'))
    expect(Boolean(page.button('Copied'))).toBe(confirms)
  })
})
