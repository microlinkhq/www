import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import BulkPdfPage from '../../../../src/pages/tools/website-to-pdf/bulk'
import BulkScreenshotPage from '../../../../src/pages/tools/website-screenshot/bulk'
import { mountToolPage, storage } from '../../../utils/tool-page'

vi.mock('@tippyjs/react', () => ({ default: ({ children }) => children }))
vi.mock('components/patterns/Layout', () => ({
  default: ({ children }) => children
}))
vi.mock('components/elements/PdfViewer/PdfViewer', () => ({
  default: ({ src }) => `PDF preview of ${src}`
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
vi.mock('components/hook/use-zip-download', () => ({
  useZipDownload: archiveName => ({
    ...globalThis.__zipStatus,
    downloadZip: files => globalThis.__downloadZip(archiveName, files),
    clearZipStatus: () => {}
  })
}))
vi.mock('components/hook/use-query-state', () => ({
  useQueryState: () => [globalThis.__query ?? {}, () => {}]
}))
vi.mock('helpers/gtag', async importOriginal => ({
  ...(await importOriginal()),
  trackEvent: (...args) => globalThis.__trackEvent(...args)
}))
vi.mock('helpers/microlink', () => ({
  default: { request: (...args) => globalThis.__request(...args) }
}))

const NOW = Date.UTC(2026, 0, 2, 3, 4, 5)
const DAY_MS = 24 * 60 * 60 * 1000
const REQUEST_MS = 500
const HISTORY_LIMIT = 50
const THUMBNAIL = 'image/jpeg;80x80;q=0.8'
const SCREENSHOT = { url: 'https://cdn.example/shot.png' }
const FILE_SIZE = { size: 2000, size_pretty: '2 kB' }

const TOOLS = [
  {
    name: 'bulk screenshots',
    Page: BulkScreenshotPage,
    field: 'ws-urls',
    entity: 'screenshot',
    historyKey: 'screenshot-history/bulk',
    event: ['screenshot generate', { variant: 'bulk' }],
    archive: 'microlink-screenshots.zip',
    data: { screenshot: { ...SCREENSHOT, ...FILE_SIZE } },
    stored: { screenshot: { ...SCREENSHOT, ...FILE_SIZE } },
    request: {
      meta: false,
      screenshot: { type: 'png', fullPage: false },
      viewport: { width: 1920, height: 1080 },
      adblock: true,
      force: false
    },
    settings: {
      type: 'png',
      fullPage: false,
      device: 'desktop',
      customWidth: '1920',
      customHeight: '1080',
      adblock: true,
      cache: true
    },
    files: [
      { url: SCREENSHOT.url, filename: 'a-example.png' },
      { url: SCREENSHOT.url, filename: 'a-example-2.png' }
    ],
    done: 'All 2 screenshots ready!',
    partial: '1 of 2 screenshots ready',
    missing: 'No screenshot returned',
    failure: 'Failed to capture screenshot',
    batchTime: 'Total time: 1.000 seconds',
    requestTime: '0.500 seconds',
    reset: 'Take more screenshots'
  },
  {
    name: 'bulk PDFs',
    Page: BulkPdfPage,
    field: 'pdf-urls',
    entity: 'PDF',
    historyKey: 'pdf-history/bulk',
    event: ['pdf bulk generate', { count: 2 }],
    archive: 'microlink-pdfs.zip',
    data: {
      pdf: { url: 'https://cdn.example/file.pdf', ...FILE_SIZE },
      screenshot: SCREENSHOT
    },
    stored: {
      pdf: { url: 'https://cdn.example/file.pdf', ...FILE_SIZE },
      screenshot: SCREENSHOT
    },
    request: {
      meta: false,
      pdf: { format: 'A4', landscape: false, scale: 0.6, margin: '10px' },
      screenshot: true,
      adblock: true,
      force: false,
      prerender: true,
      mediaType: 'screen'
    },
    settings: {
      format: 'A4',
      landscape: false,
      mediaType: 'screen',
      scale: '0.6',
      margin: '10px',
      width: '',
      height: '',
      pageFrom: '',
      pageTo: '',
      adblock: true,
      cache: true,
      waitForLoad: false
    },
    files: [
      { url: 'https://cdn.example/file.pdf', filename: 'a.example-one.pdf' },
      { url: 'https://cdn.example/file.pdf', filename: 'a.example-two.pdf' }
    ],
    done: 'All 2 PDFs ready!',
    partial: '1 of 2 PDFs ready',
    missing: 'No PDF returned',
    failure: 'Failed to generate PDF',
    batchTime: 'Total time: 1.000 seconds',
    requestTime: '500 milliseconds',
    reset: 'Generate more PDFs'
  }
]

const IDLE = /Up to 25 (screenshots|PDFs) at once/
const URLS = ['https://a.example/one', 'https://a.example/two']

describe.each(TOOLS)('$name', tool => {
  let page

  const respond = data => async () => {
    vi.advanceTimersByTime(REQUEST_MS)
    return {
      status: 'success',
      data,
      response: { headers: { 'x-cache-status': 'MISS' } }
    }
  }
  const mount = async () => {
    page = await mountToolPage(tool.Page)
  }
  const seed = entries =>
    storage.setItem(tool.historyKey, JSON.stringify(entries))
  const history = () => storage.read(tool.historyKey)
  const savedEntry = (id, overrides) => ({
    id,
    createdAt: NOW - 1000,
    ...tool.stored,
    settings: { url: `https://${id}.example`, ...tool.settings },
    ...overrides
  })
  const generate = () => page.click(page.button('Generate'))
  const submit = async urls => {
    await page.type(page.byId(tool.field), urls.join('\n'))
    await generate()
  }

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'], now: NOW })
    storage.clear()
    vi.stubGlobal('__query', {})
    vi.stubGlobal('__zipStatus', { isZipping: false, zipError: '' })
    vi.stubGlobal('__trackEvent', vi.fn())
    vi.stubGlobal('__downloadZip', vi.fn())
    vi.stubGlobal('__request', vi.fn(respond(tool.data)))
  })

  afterEach(async () => {
    await page.unmount()
    vi.unstubAllGlobals()
    vi.useRealTimers()
  })

  test('requests every URL in order, then downloads them as one ZIP', async () => {
    await mount()
    await submit(URLS)
    expect(JSON.stringify(globalThis.__request.mock.calls)).toBe(
      JSON.stringify(URLS.map(url => [url, tool.request]))
    )
    expect(globalThis.__trackEvent.mock.calls).toEqual([tool.event])
    expect(globalThis.__downloadZip.mock.calls).toEqual([
      [tool.archive, tool.files]
    ])
    expect(page.text()).toContain(tool.done)
    expect(page.text()).toContain(tool.batchTime)
    expect(page.text()).toContain('4 KB')
  })

  test('waits for one request before it starts the next', async () => {
    const settle = []
    globalThis.__request.mockImplementation(
      () => new Promise(resolve => settle.push(resolve))
    )
    seed([savedEntry('old')])
    await mount()
    const row = () => page.byLabel(`Load ${tool.entity} of https://old.example`)
    await submit(URLS)
    expect(globalThis.__request).toHaveBeenCalledTimes(1)
    expect(row().attributes.tabindex).toBe('-1')
    const next = await respond(tool.data)()
    await page.run(() => settle[0](next))
    expect(globalThis.__request).toHaveBeenCalledTimes(2)
    expect(page.text()).toContain(tool.requestTime)
    await page.run(() => settle[1](next))
    expect(page.text()).toContain(tool.done)
    expect(row().attributes.tabindex).toBe('0')
  })

  test('shows no history before the first batch', async () => {
    await mount()
    expect(page.text()).not.toMatch(/Recent (screenshots|PDFs)/)
  })

  test('saves each result under its key with the exact stored shape', async () => {
    await mount()
    await submit(URLS)
    const { screenshot, pdf } = tool.stored
    const saved = history()
    const expected = URLS.map((url, index) => ({
      id: `${NOW + REQUEST_MS * (index + 1)}-${index}`,
      createdAt: NOW + REQUEST_MS * (index + 1),
      pdf,
      screenshot,
      thumbnail: THUMBNAIL,
      nerdStats: { 'x-cache-status': 'MISS' },
      responseData: JSON.stringify(
        { status: 'success', data: tool.data },
        null,
        2
      ),
      mqlQuery: saved.at(-1 - index).mqlQuery,
      settings: { url, ...tool.settings }
    })).reverse()
    expect(storage.getItem(tool.historyKey)).toBe(JSON.stringify(expected))
    saved.forEach(entry => expect(entry.mqlQuery).toContain(entry.settings.url))
  })

  test('keeps the newest entries when the history is full', async () => {
    seed(Array.from({ length: HISTORY_LIMIT }, (_, i) => savedEntry(`s${i}`)))
    await mount()
    await submit(URLS)
    const ids = history().map(entry => entry.id)
    expect(ids).toHaveLength(HISTORY_LIMIT)
    expect(ids[2]).toBe('s0')
    expect(ids.at(-1)).toBe(`s${HISTORY_LIMIT - 3}`)
  })

  test('drops entries that are a day old when it opens', async () => {
    seed([
      savedEntry('fresh', { createdAt: NOW - DAY_MS + 1 }),
      savedEntry('expired', { createdAt: NOW - DAY_MS })
    ])
    await mount()
    expect(history().map(entry => entry.id)).toEqual(['fresh'])
  })

  test.each([
    ['a request that fails', () => Promise.reject(new Error('')), 'failure'],
    ['a response without the file', async () => ({ data: {} }), 'missing']
  ])('goes on after %s and offers the rest', async (_, fail, message) => {
    globalThis.__request.mockImplementationOnce(fail)
    await mount()
    await submit(URLS)
    expect(globalThis.__request).toHaveBeenCalledTimes(2)
    expect(page.text()).toContain(tool.partial)
    expect(page.text()).toContain(tool[message])
    expect(history().map(entry => entry.settings.url)).toEqual([URLS[1]])
    expect(globalThis.__downloadZip).not.toHaveBeenCalled()

    await page.click(page.button('Download ZIP (1'))
    const [[archive, files]] = globalThis.__downloadZip.mock.calls
    expect(archive).toBe(tool.archive)
    expect(files).toHaveLength(1)

    await page.click(page.button(tool.reset))
    expect(page.text()).not.toContain(tool.partial)
  })

  test('stops asking once the daily limit is reached', async () => {
    globalThis.__request.mockRejectedValueOnce({
      statusCode: 429,
      message: 'Too many requests'
    })
    await mount()
    await submit([...URLS, 'https://b.example'])
    expect(globalThis.__request).toHaveBeenCalledTimes(1)
    expect(page.button(tool.reset)).toBeUndefined()
    expect(history()).toEqual([])
  })

  test('reopening an entry shows its file without asking for it again', async () => {
    seed([savedEntry('old')])
    await mount()
    expect(page.text()).toMatch(IDLE)
    await page.click(page.byLabel(`Load ${tool.entity} of https://old.example`))
    expect(page.text()).not.toMatch(IDLE)
    expect(globalThis.__request).not.toHaveBeenCalled()
  })

  test('?state= shows its error while no batch has run', async () => {
    vi.stubGlobal('__query', { state: 'ETIMEOUT' })
    await mount()
    expect(page.text()).toContain('Request timed out')
    await submit(URLS)
    expect(page.text()).toContain(tool.done)
    expect(page.text()).not.toContain('Request timed out')
  })

  test.each([
    ['every file worked', 0],
    ['a file failed', 1]
  ])(
    'announces the ZIP in the summary and the history when %s',
    async (_, failures) => {
      if (failures) globalThis.__request.mockImplementationOnce(respond({}))
      const announced = text =>
        page
          .all(node => ['alert', 'status'].includes(node.attributes.role))
          .filter(node => node.textContent.includes(text)).length

      vi.stubGlobal('__zipStatus', { isZipping: false, zipError: 'ZIP broke' })
      await mount()
      await submit(URLS)
      expect(announced('ZIP broke')).toBe(2)
      await page.unmount()

      storage.clear()
      vi.stubGlobal('__zipStatus', { isZipping: true, zipError: '' })
      if (failures) globalThis.__request.mockImplementationOnce(respond({}))
      await mount()
      await submit(URLS)
      expect(page.text()).toContain(
        failures ? 'Creating ZIP…' : 'Creating your ZIP file…'
      )
      expect(announced('ZIP broke')).toBe(0)
      expect(page.button('Download ZIP')).toBeUndefined()
    }
  )

  test('deletes the selected entries only', async () => {
    seed([savedEntry('old')])
    await mount()
    await submit(URLS)
    expect(history()).toHaveLength(3)
    await page.click(page.button('Delete'))
    await page.click(page.button('Are you sure?'))
    expect(history().map(entry => entry.id)).toEqual(['old'])
  })
})

test('?error=rate-limit shows a sample of rate limited results in the PDF tool', async () => {
  storage.clear()
  const page = await mountToolPage(BulkPdfPage, {
    location: { search: '?error=rate-limit', pathname: '/' }
  })
  expect(page.text()).not.toMatch(IDLE)
  expect(page.button('Generate more PDFs')).toBeUndefined()
  await page.unmount()
  vi.unstubAllGlobals()
})

describe('reopened entries', () => {
  let page

  const seed = (key, entries) => storage.setItem(key, JSON.stringify(entries))
  const open = (entity, id) =>
    page.click(page.byLabel(`Load ${entity} of https://${id}.example`))

  beforeEach(() => {
    storage.clear()
    vi.stubGlobal('__query', {})
    vi.stubGlobal('__zipStatus', { isZipping: false, zipError: '' })
    vi.stubGlobal('__trackEvent', vi.fn())
    vi.stubGlobal(
      '__request',
      vi.fn(async () => ({ status: 'success', data: { title: 'x' } }))
    )
  })

  afterEach(async () => {
    await page.unmount()
    vi.unstubAllGlobals()
  })

  test('a screenshot shows its saved stats, and the panel stays open for the next one', async () => {
    const entry = (id, nerdStats) => ({
      id,
      createdAt: Date.now(),
      screenshot: { url: `https://cdn.example/${id}.png` },
      nerdStats,
      settings: { url: `https://${id}.example` }
    })
    seed('screenshot-history/bulk', [
      entry('a', { 'x-cache-status': 'HIT' }),
      entry('b', { 'x-cache-status': 'BYPASS' })
    ])
    page = await mountToolPage(BulkScreenshotPage)
    const paint = () =>
      page.fire(page.all(node => page.props(node).onLoad)[0], 'onLoad')
    await open('screenshot', 'a')
    await paint()
    await page.click(page.byLabel('Show stats for nerds'))
    expect(page.text()).toContain('HIT')
    await open('screenshot', 'b')
    await paint()
    expect(page.text()).toContain('BYPASS')

    await page.type(page.byId('ws-urls'), 'https://a.example')
    await page.click(page.button('Generate'))
    expect(page.text()).toContain('No screenshot returned')
    await open('screenshot', 'a')
    await paint()
    expect(page.text()).not.toContain('HIT')
  })

  test.each([
    [
      'screenshot',
      BulkScreenshotPage,
      'screenshot-history/bulk',
      'screenshot',
      'screenshot.png'
    ],
    ['PDF', BulkPdfPage, 'pdf-history/bulk', 'pdf', 'document.pdf']
  ])(
    'a %s saved without a usable address is still named in the ZIP',
    async (entity, Page, historyKey, assetKey, filename) => {
      vi.stubGlobal('__downloadZip', vi.fn())
      const url = 'https://cdn.example/file'
      seed(historyKey, [
        {
          id: 'a',
          createdAt: Date.now(),
          [assetKey]: { url },
          settings: { url: 'nope' }
        }
      ])
      page = await mountToolPage(Page)
      await page.fire(page.byLabel(`Select ${entity} of nope`), 'onChange')
      await page.click(page.button('ZIP'))
      expect(globalThis.__downloadZip.mock.calls[0][1]).toEqual([
        { url, filename }
      ])
    }
  )

  test('a viewport too big for a batch asks for nothing', async () => {
    page = await mountToolPage(BulkScreenshotPage)
    await page.type(page.byId('ws-urls'), 'https://a.example')
    await page.type(page.byId('ws-width'), '6000')
    await page.type(page.byId('ws-height'), '2001')
    await page.click(page.button('Generate'))
    expect(globalThis.__request).not.toHaveBeenCalled()
    expect(page.text()).toContain('Please use 8000px or less.')
  })

  test('a PDF brings back its options for the next batch', async () => {
    seed('pdf-history/bulk', [
      {
        id: 'a',
        createdAt: Date.now(),
        pdf: { url: 'https://cdn.example/a.pdf' },
        settings: {
          url: 'https://a.example',
          format: 'Letter',
          landscape: true,
          pageFrom: '2',
          cache: false
        }
      }
    ])
    page = await mountToolPage(BulkPdfPage)
    await page.type(page.byId('pdf-urls'), 'https://b.example')
    await open('PDF', 'a')
    expect(page.text()).toContain('PDF preview of https://cdn.example/a.pdf')
    await page.click(page.button('Generate'))
    expect(globalThis.__request.mock.calls).toEqual([
      [
        'https://b.example',
        {
          meta: false,
          pdf: {
            format: 'Letter',
            landscape: true,
            scale: 0.6,
            margin: '10px',
            pageRanges: '2-'
          },
          screenshot: true,
          adblock: true,
          force: true,
          prerender: true,
          mediaType: 'screen'
        }
      ]
    ])
    expect(page.text()).toContain('No PDF returned')
  })

  test('a PDF keeps its page range for the next batch', async () => {
    const pageRanges = () =>
      globalThis.__request.mock.calls.map(([, { pdf }]) => pdf.pageRanges)
    globalThis.__request.mockResolvedValue({
      status: 'success',
      data: { pdf: { url: 'https://cdn.example/a.pdf' } },
      response: { headers: {} }
    })
    vi.stubGlobal('__downloadZip', vi.fn())
    seed('pdf-history/bulk', [
      {
        id: 'a',
        createdAt: Date.now(),
        pdf: { url: 'https://cdn.example/a.pdf' },
        settings: { url: 'https://a.example', pageFrom: '2', pageTo: '3' }
      }
    ])
    page = await mountToolPage(BulkPdfPage)
    await page.type(page.byId('pdf-urls'), 'https://b.example')
    await open('PDF', 'a')
    await page.click(page.button('Generate'))
    expect(storage.read('pdf-history/bulk')[0].settings).toMatchObject({
      url: 'https://b.example',
      pageFrom: '2',
      pageTo: '3'
    })
    expect(pageRanges()).toEqual(['2-3'])
  })
})
