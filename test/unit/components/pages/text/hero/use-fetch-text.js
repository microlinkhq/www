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

const { useFetchText } = await import(
  '../../../../../../src/components/pages/text/hero/use-fetch-text'
)
const { DEFAULT_VALUES } = await import(
  '../../../../../../src/components/pages/text/hero/text-options'
)

const URL = 'https://example.com'
const HEADINGS = { ...DEFAULT_VALUES, headings: true }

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

const success = (text = 'First.\nSecond.') => answer({ data: { text } })

let root
let fetchText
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
    fetchText = useFetchText(state)
    return null
  }
  root = createHeadlessRoot({ window: { AbortController } })
  await act(async () => root.render(createElement(Probe)))
})

afterEach(async () => {
  await act(async () => root.unmount())
  vi.unstubAllGlobals()
})

describe('useFetchText', () => {
  test('stores the paragraphs of the readable text', async () => {
    await fetchText(URL)
    expect(mocks.fetchApi.mock.calls[0][0]).toBe(
      `url=${encodeURIComponent(URL)}&text&meta=false`
    )
    expect(state.setResult).toHaveBeenCalledWith({
      url: URL,
      paragraphs: ['First.', 'Second.'],
      noun: 'paragraph'
    })
    expect(state.setNerdStats).toHaveBeenLastCalledWith(
      expect.objectContaining({
        response: JSON.stringify({ text: 'First.\nSecond.' }, null, 2)
      })
    )
    expect(state.setIsLoading.mock.calls).toEqual([[true], [false]])
  })

  test('a list answer keeps one item per entry, named by the options', async () => {
    mocks.fetchApi = vi.fn(async () => success(['Intro', 'Design']))
    await fetchText(URL, { options: HEADINGS })
    expect(mocks.fetchApi.mock.calls[0][0]).toContain('text.selectorAll=')
    expect(state.setResult).toHaveBeenCalledWith({
      url: URL,
      paragraphs: ['Intro', 'Design'],
      noun: 'heading'
    })
  })

  test('a selector that matched nothing stores no paragraphs', async () => {
    mocks.fetchApi = vi.fn(async () => success(null))
    await fetchText(URL, { options: HEADINGS })
    expect(state.setResult.mock.lastCall[0].paragraphs).toEqual([])
    expect(state.setError.mock.calls).toEqual([[null]])
  })

  test('tracks only a submitted URL', async () => {
    await fetchText(URL)
    expect(mocks.trackEvent).not.toHaveBeenCalled()
    await fetchText(URL, { track: true })
    expect(mocks.trackEvent).toHaveBeenCalledWith('demo submit', {
      product: 'text'
    })
  })

  test('a newer request aborts the older one and ignores its answer', async () => {
    const first = deferred()
    const second = deferred()
    mocks.fetchApi
      .mockImplementationOnce(() => first.promise)
      .mockImplementationOnce(() => second.promise)

    const older = fetchText(URL)
    const olderSignal = mocks.fetchApi.mock.calls[0][1].signal
    const newer = fetchText('https://newer.example')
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
    await fetchText(URL)
    expect(state.setError).toHaveBeenLastCalledWith({
      code: 'EFATAL',
      message: 'boom'
    })
    expect(state.setResult).not.toHaveBeenCalled()
  })

  test('an unreadable body is not blamed on the page', async () => {
    mocks.fetchApi = async () => answer(null)
    await fetchText(URL)
    expect(state.setError.mock.lastCall[0].message).toBe(
      'The response could not be read. Try again.'
    )
    expect(state.setResult).not.toHaveBeenCalled()
  })

  test('a network failure is shown, an abort stays silent', async () => {
    mocks.fetchApi = async () => {
      throw new Error('offline')
    }
    await fetchText(URL)
    expect(state.setError.mock.lastCall[0].message).toBe('offline')
    expect(state.setIsLoading).toHaveBeenLastCalledWith(false)

    state.setError.mockClear()
    mocks.fetchApi = async () => {
      throw Object.assign(new Error('aborted'), { name: 'AbortError' })
    }
    await fetchText(URL)
    expect(state.setError.mock.calls).toEqual([[null]])
  })
})
