import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import AnimatedPage from '../../../../src/pages/tools/website-screenshot/animated'
import BulkPdfPage from '../../../../src/pages/tools/website-to-pdf/bulk'
import PdfPage from '../../../../src/pages/tools/website-to-pdf'
import ScreenshotPage from '../../../../src/pages/tools/website-screenshot'
import { mountToolPage, storage } from '../../../utils/tool-page'

vi.mock('@tippyjs/react', () => ({ default: ({ children }) => children }))
vi.mock('components/patterns/Layout', () => ({
  default: ({ children }) => children
}))
vi.mock('components/elements/PdfViewer/PdfViewer', () => ({
  default: () => 'PDF preview'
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
vi.mock('components/hook/use-clipboard', () => ({
  useClipboard: () => [
    () => null,
    async args => {
      const copied = await globalThis.__copy(args)
      args.onSettled?.(copied)
    }
  ]
}))
vi.mock('helpers/gtag', () => ({
  trackEvent: (...args) => globalThis.__trackEvent(...args)
}))
vi.mock('helpers/microlink', () => ({
  default: { request: (...args) => globalThis.__request(...args) }
}))

const FEEDBACK_MS = 1500
const BLOB_URL = 'blob:download'
const IMAGE = 'https://cdn.example/shot.png'
const VIDEO = 'https://cdn.example/shot.mp4'
const PDF = 'https://cdn.example/file.pdf'
const SAVED_ENTRY = {
  id: 'old',
  createdAt: Date.now(),
  pdf: { url: PDF },
  settings: { url: 'https://old.example/page' }
}

const generateFrom = field => async page => {
  await page.type(page.byId(field), 'https://example.com')
  await page.click(page.button('Generate'))
  const [loading] = page.all(
    node => page.props(node).onLoad || page.props(node).onLoadedData
  )
  if (!loading) return
  const { onLoad } = page.props(loading)
  await page.fire(loading, onLoad ? 'onLoad' : 'onLoadedData')
}

const reopenBulk = async page =>
  page.click(page.byLabel('Load PDF of https://old.example/page'))

const TOOLS = [
  {
    name: 'website screenshot',
    Page: ScreenshotPage,
    show: generateFrom('ws-url'),
    url: IMAGE,
    fileName: /^screenshot-\d+\.png$/,
    openLabel: 'Open screenshot in new tab',
    events: [
      ['screenshot download', { variant: 'standard' }],
      ['screenshot copy url', { variant: 'standard' }]
    ],
    saves: true,
    savingIcon: 'loader',
    confirmsCopy: true
  },
  {
    name: 'animated screenshot',
    Page: AnimatedPage,
    show: generateFrom('ws-url'),
    url: VIDEO,
    fileName: /^animated-screenshot-\d+\.mp4$/,
    openLabel: 'Open animated screenshot in new tab',
    events: [
      ['screenshot download', { variant: 'animated' }],
      ['screenshot copy url', { variant: 'animated' }]
    ],
    saves: false,
    confirmsCopy: false
  },
  {
    name: 'website to PDF',
    Page: PdfPage,
    show: generateFrom('pdf-url'),
    url: PDF,
    fileName: /^example\.com-\d{8}-\d{4}\.pdf$/,
    openLabel: 'Open PDF in new tab',
    events: [['pdf download'], ['pdf copy url']],
    saves: true,
    savingIcon: 'loader',
    confirmsCopy: true
  },
  {
    name: 'bulk PDF preview',
    Page: BulkPdfPage,
    show: reopenBulk,
    url: PDF,
    fileName: /^old\.example-page\.pdf$/,
    openLabel: 'Open PDF in new tab',
    events: [],
    saves: true,
    savingIcon: 'check',
    confirmsCopy: true
  }
]

describe.each(TOOLS)('$name result actions', tool => {
  let page
  let downloads

  const action = label =>
    page.all(
      node =>
        ['A', 'BUTTON'].includes(node.nodeName) && node.textContent === label
    )[0]

  const iconOf = node =>
    node.childNodes[0].attributes.class.match(/lucide-(?!icon)([a-z-]+)/)[1]

  const show = async () => {
    page = await mountToolPage(tool.Page)
    page.document.body = {
      appendChild: link => {
        link.click = () => downloads.push([link.href, link.download])
        link.remove = () => {}
      }
    }
    await tool.show(page)
    globalThis.__trackEvent.mockClear()
  }

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    downloads = []
    storage.clear()
    storage.setItem('pdf-history/bulk', JSON.stringify([SAVED_ENTRY]))
    vi.spyOn(URL, 'createObjectURL').mockReturnValue(BLOB_URL)
    vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {})
    vi.stubGlobal(
      '__copy',
      vi.fn(async () => true)
    )
    vi.stubGlobal('__trackEvent', vi.fn())
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({ ok: true, blob: async () => ({}) }))
    )
    vi.stubGlobal(
      '__request',
      vi.fn(async () => ({
        status: 'success',
        data: {
          screenshot: { url: IMAGE, animated: { url: VIDEO } },
          pdf: { url: PDF }
        },
        response: { headers: {} }
      }))
    )
  })

  afterEach(async () => {
    await page.unmount()
    vi.useRealTimers()
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  test.each(['Download', 'Copy URL'])(
    'offers %s as a native button, so Tab, Enter and Space work',
    async label => {
      await show()
      expect(action(label).nodeName).toBe('BUTTON')
      expect(page.props(action(label)).type).toBe('button')
    }
  )

  test('downloads the file under its own name', async () => {
    await show()
    await page.fire(action('Download'), 'onClick')
    expect(globalThis.fetch).toHaveBeenCalledWith(tool.url)
    const [[href, fileName]] = downloads
    expect(href).toBe(BLOB_URL)
    expect(fileName).toMatch(tool.fileName)
    expect(globalThis.__trackEvent.mock.calls).toEqual(tool.events.slice(0, 1))
    expect(Boolean(action('Saving'))).toBe(tool.saves)
    expect(iconOf(action(tool.saves ? 'Saving' : 'Download'))).toContain(
      tool.savingIcon ?? 'download'
    )
    await page.wait(FEEDBACK_MS)
    expect(action('Download')).toBeDefined()
  })

  test('copies the file URL', async () => {
    await show()
    await page.click(action('Copy URL'))
    expect(globalThis.__copy.mock.calls[0][0].copy).toBe(tool.url)
    expect(globalThis.__trackEvent.mock.calls).toEqual(tool.events.slice(1))
    expect(Boolean(action('Copied'))).toBe(tool.confirmsCopy)
    await page.wait(FEEDBACK_MS)
    expect(action('Copy URL')).toBeDefined()
  })

  test('a refused second copy drops the earlier confirmation', async () => {
    await show()
    await page.click(action('Copy URL'))
    globalThis.__copy.mockResolvedValue(false)
    await page.click(action(tool.confirmsCopy ? 'Copied' : 'Copy URL'))
    expect(action('Copied')).toBeUndefined()
  })

  test('confirms nothing when the browser refuses the copy', async () => {
    globalThis.__copy.mockResolvedValue(false)
    await show()
    await page.click(action('Copy URL'))
    expect(globalThis.__copy).toHaveBeenCalledOnce()
    expect(action('Copied')).toBeUndefined()
    expect(action('Copy URL')).toBeDefined()
  })

  test.each([
    [
      'refuses it',
      async () => ({
        ok: false,
        statusText: 'Forbidden',
        blob: async () => ({})
      })
    ],
    [
      'cannot be reached',
      async () => {
        throw new TypeError('Failed to fetch')
      }
    ]
  ])(
    'opens the file in a new tab when the server %s on download',
    async (_, response) => {
      await show()
      globalThis.window.open = vi.fn()
      globalThis.fetch.mockImplementation(response)
      await page.fire(action('Download'), 'onClick')
      expect(globalThis.window.open).toHaveBeenCalledWith(
        tool.url,
        '_blank',
        'noopener,noreferrer'
      )
      expect(downloads).toEqual([])
    }
  )

  test.each(
    [
      ['Download', 'Saving', tool.saves],
      ['Copy URL', 'Copied', tool.confirmsCopy]
    ].filter(([, , confirms]) => confirms)
  )(
    'keeps the %s feedback up after a second click',
    async (label, feedback) => {
      await show()
      await page.fire(action(label), 'onClick')
      await page.wait(FEEDBACK_MS - 500)
      await page.fire(action(feedback), 'onClick')
      await page.wait(FEEDBACK_MS - 500)
      expect(action(feedback)).toBeDefined()
      await page.wait(500)
      expect(action(label)).toBeDefined()
    }
  )

  test('opens the file in a new tab', async () => {
    await show()
    expect(page.byLabel(tool.openLabel).nodeName).toBe('A')
    expect(page.byLabel(tool.openLabel).attributes).toMatchObject({
      href: tool.url,
      target: '_blank',
      rel: 'noopener noreferrer'
    })
  })
})
