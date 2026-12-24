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
vi.mock('helpers/is-ssr', () => ({
  get isSSR () {
    return typeof window === 'undefined'
  }
}))
vi.mock('helpers/microlink', () => ({
  default: { request: (...args) => globalThis.__request(...args) }
}))

const MARKDOWN = 'A paragraph only the answer has.'

const refuse = async () => {
  throw new Error('denied')
}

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
    vi.useRealTimers()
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
    ['confirms nothing when the browser refuses the copy', refuse, false]
  ])('%s', async (_, writeText, confirms) => {
    vi.stubGlobal('navigator', { clipboard: { writeText } })
    page = await mountToolPage(MarkdownPage)
    await page.type(page.byId('md-url'), 'https://example.com')
    await page.click(page.button('Convert'))
    await page.click(page.button('Copy'))
    expect(Boolean(page.button('Copied'))).toBe(confirms)
  })

  const HISTORY = ['https://a.example', 'https://b.example'].map(
    (url, index) => ({
      id: String(index),
      settings: { url },
      markdown: MARKDOWN,
      createdAt: Date.now()
    })
  )
  const copyOf = entry => `Copy markdown of ${entry.settings.url}`
  const isConfirmed = entry =>
    page.byLabel(copyOf(entry)).childNodes[0].attributes.class.includes('check')

  const clickCopy = entry =>
    page.click(page.byLabel(copyOf(entry)), undefined, {
      stopPropagation () {}
    })

  const mountHistory = async writeText => {
    vi.stubGlobal('navigator', { clipboard: { writeText } })
    storage.setItem('markdown-history', JSON.stringify(HISTORY))
    page = await mountToolPage(MarkdownPage)
  }

  test.each([
    ['a history card confirms a copy', async () => {}, true],
    ['a history card confirms nothing on a refused copy', refuse, false]
  ])('%s', async (_, writeText, confirms) => {
    await mountHistory(writeText)
    await clickCopy(HISTORY[0])
    expect(isConfirmed(HISTORY[0])).toBe(confirms)
  })

  test('a second history copy keeps its confirmation for the full time', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    await mountHistory(async () => {})
    await clickCopy(HISTORY[0])
    await page.wait(1000)
    await clickCopy(HISTORY[1])
    await page.wait(1000)
    expect(isConfirmed(HISTORY[1])).toBe(true)
    await page.wait(500)
    expect(isConfirmed(HISTORY[1])).toBe(false)
  })

  test('a second copy of the result keeps its confirmation for the full time', async () => {
    vi.stubGlobal('navigator', { clipboard: { writeText: async () => {} } })
    page = await mountToolPage(MarkdownPage)
    await page.type(page.byId('md-url'), 'https://example.com')
    await page.click(page.button('Convert'))
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    await page.click(page.button('Copy'))
    await page.wait(1000)
    await page.click(page.button('Copied'))
    await page.wait(1000)
    expect(page.button('Copied')).toBeDefined()
    await page.wait(500)
    expect(page.button('Copied')).toBeUndefined()
  })

  test.each(['Copy', 'Download'])(
    'Enter on the %s button of a history card does not load the entry',
    async action => {
      await mountHistory(async () => {})
      const card = page.byLabel(`Load markdown of ${HISTORY[0].settings.url}`)
      const preventDefault = vi.fn()
      await page.press(card, 'Enter', {
        target: page.byLabel(
          `${action} markdown of ${HISTORY[0].settings.url}`
        ),
        preventDefault
      })
      expect(preventDefault).not.toHaveBeenCalled()
      expect(resultPanes()).toEqual([])
      await page.press(card, 'Enter')
      expect(resultPanes()).toEqual([MARKDOWN])
    }
  )

  test('a history card ignores Enter while a conversion is loading', async () => {
    globalThis.__request.mockReturnValue(new Promise(() => {}))
    await mountHistory(async () => {})
    await page.type(page.byId('md-url'), 'https://example.com')
    await page.click(page.button('Convert'))
    const card = page.byLabel(`Load markdown of ${HISTORY[0].settings.url}`)
    expect(page.props(card).onKeyDown).toBeUndefined()
  })

  const refuseSecondCopy = () =>
    vi.fn().mockResolvedValueOnce().mockRejectedValue(new Error('denied'))

  test('a refused second history copy drops the earlier confirmation', async () => {
    await mountHistory(refuseSecondCopy())
    await clickCopy(HISTORY[0])
    await clickCopy(HISTORY[1])
    expect(isConfirmed(HISTORY[0])).toBe(false)
    expect(isConfirmed(HISTORY[1])).toBe(false)
  })

  test('a refused second copy of the result drops the earlier confirmation', async () => {
    vi.stubGlobal('navigator', {
      clipboard: { writeText: refuseSecondCopy() }
    })
    page = await mountToolPage(MarkdownPage)
    await page.type(page.byId('md-url'), 'https://example.com')
    await page.click(page.button('Convert'))
    await page.click(page.button('Copy'))
    await page.click(page.button('Copied'))
    expect(page.button('Copied')).toBeUndefined()
  })
})
