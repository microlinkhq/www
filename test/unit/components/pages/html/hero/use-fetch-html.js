import { act, createElement } from 'react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import { createHeadlessRoot } from '../../../../../utils/headless-root'

const mocks = vi.hoisted(() => ({ fetchApi: null, trackEvent: null }))

vi.mock('helpers/api-fetch', () => ({
  fetchApi: (...args) => mocks.fetchApi(...args)
}))
vi.mock('helpers/gtag', () => ({
  trackEvent: (...args) => mocks.trackEvent(...args)
}))

const { htmlSnippets, useFetchHtml } = await import(
  '../../../../../../src/components/pages/html/hero/use-fetch-html'
)
const { DEFAULT_VALUES } = await import(
  '../../../../../../src/components/pages/html/hero/html-options'
)

const URL = 'https://example.com'
const HTML = '<html><body>hi</body></html>'

const deferred = () => {
  const handle = {}
  handle.promise = new Promise((resolve, reject) => {
    handle.resolve = resolve
    handle.reject = reject
  })
  return handle
}

const answer = (json, res = {}) => ({
  res: { ok: true, status: 200, headers: new Headers(), ...res },
  json
})

const success = () => answer({ data: { html: HTML } })

let root
let fetchHtml
let state

beforeEach(async () => {
  mocks.fetchApi = vi.fn(async () => success())
  mocks.trackEvent = vi.fn()
  state = {
    abortRef: { current: null },
    setIsLoading: vi.fn(),
    setError: vi.fn(),
    setResult: vi.fn(),
    setNerdStats: vi.fn(),
    options: DEFAULT_VALUES
  }
  const Probe = () => {
    fetchHtml = useFetchHtml(state)
    return null
  }
  root = createHeadlessRoot({ window: { AbortController } })
  await act(async () => root.render(createElement(Probe)))
})

afterEach(async () => {
  await act(async () => root.unmount())
  vi.unstubAllGlobals()
})

describe('useFetchHtml', () => {
  test('stores the HTML with its size and the raw response', async () => {
    await fetchHtml(URL, { options: { ...DEFAULT_VALUES, main: true } })
    expect(mocks.fetchApi.mock.calls[0][0]).toContain('data.html.selector=main')
    expect(state.setResult).toHaveBeenCalledWith({
      url: URL,
      html: HTML,
      bytes: HTML.length
    })
    expect(state.setNerdStats).toHaveBeenLastCalledWith(
      expect.objectContaining({
        response: JSON.stringify({ html: HTML }, null, 2)
      })
    )
    expect(state.setIsLoading.mock.calls).toEqual([[true], [false]])
  })

  test('falls back to the current options', async () => {
    await fetchHtml(URL)
    expect(mocks.fetchApi.mock.calls[0][0]).toBe(
      `url=${encodeURIComponent(URL)}&data.html.attr=html&meta=false&prerender`
    )
  })

  test('a selector that matched nothing stores an empty document', async () => {
    mocks.fetchApi = async () => answer({ data: { html: null } })
    await fetchHtml(URL)
    expect(state.setResult).toHaveBeenCalledWith({
      url: URL,
      html: '',
      bytes: 0
    })
    expect(state.setError.mock.calls).toEqual([[null]])
  })

  test('tracks only a submitted URL', async () => {
    await fetchHtml(URL)
    expect(mocks.trackEvent).not.toHaveBeenCalled()
    await fetchHtml(URL, { track: true })
    expect(mocks.trackEvent).toHaveBeenCalledWith('demo submit', {
      product: 'html'
    })
  })

  test('a newer request aborts the older one and ignores its answer', async () => {
    const first = deferred()
    const second = deferred()
    mocks.fetchApi
      .mockImplementationOnce(() => first.promise)
      .mockImplementationOnce(() => second.promise)

    const older = fetchHtml(URL)
    const olderSignal = mocks.fetchApi.mock.calls[0][1].signal
    const newer = fetchHtml('https://newer.example')
    expect(olderSignal.aborted).toBe(true)

    first.resolve(success())
    await older
    expect(state.setResult).not.toHaveBeenCalled()

    second.resolve(success())
    await newer
    expect(state.setResult).toHaveBeenCalledTimes(1)
    expect(state.setResult.mock.calls[0][0].url).toBe('https://newer.example')
  })

  test('an API error is shown with its message', async () => {
    mocks.fetchApi = async () =>
      answer({ code: 'EFATAL', message: 'boom' }, { ok: false, status: 500 })
    await fetchHtml(URL)
    expect(state.setError).toHaveBeenLastCalledWith({
      code: 'EFATAL',
      message: 'boom'
    })
    expect(state.setResult).not.toHaveBeenCalled()
  })

  test.each([null, {}])('an unreadable body %o is reported', async json => {
    mocks.fetchApi = async () => answer(json)
    await fetchHtml(URL)
    expect(state.setError.mock.lastCall[0].message).toBe(
      'The response could not be read. Try again.'
    )
    expect(state.setResult).not.toHaveBeenCalled()
  })

  test('a network failure is shown', async () => {
    mocks.fetchApi = async () => {
      throw new Error('offline')
    }
    await fetchHtml(URL)
    expect(state.setError.mock.lastCall[0].message).toBe('offline')
    expect(state.setIsLoading).toHaveBeenLastCalledWith(false)
  })

  test('an AbortError stays silent', async () => {
    mocks.fetchApi = async () => {
      throw Object.assign(new Error('aborted'), { name: 'AbortError' })
    }
    await fetchHtml(URL)
    expect(state.setError.mock.calls).toEqual([[null]])
  })
})

describe('htmlSnippets', () => {
  test('carry the toggled options', () => {
    const snippets = htmlSnippets(URL, { ...DEFAULT_VALUES, idle: true })
    expect(snippets.cURL).toContain('waitUntil=networkidle0')
    expect(snippets.cURL).toContain('data.html.attr=html')
  })
})
