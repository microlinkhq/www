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

const { SAVED_RESULTS, useFetchMedia } = await import(
  '../../../../../../src/components/pages/media/hero/use-fetch-media'
)
const { DEFAULT_VALUES } = await import(
  '../../../../../../src/components/pages/media/hero/media-options'
)

const URL = 'https://example.com'
const [SAVED] = SAVED_RESULTS
const DATA = { video: { url: 'https://cdn.example.com/a.mp4' } }

const answer = () => ({
  res: { ok: true, status: 200, headers: new Headers() },
  json: { data: DATA }
})

let root
let fetchMedia
let state

beforeEach(async () => {
  mocks.fetchApi = vi.fn(async () => answer())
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
    fetchMedia = useFetchMedia(state)
    return null
  }
  root = createHeadlessRoot({ window: { AbortController } })
  await act(async () => root.render(createElement(Probe)))
})

afterEach(async () => {
  await act(async () => root.unmount())
  vi.unstubAllGlobals()
})

describe('useFetchMedia', () => {
  test('stores the response under the url that was asked for', async () => {
    await fetchMedia(URL, { track: true })
    expect(state.setResult).toHaveBeenCalledWith({ ...DATA, url: URL })
    expect(mocks.trackEvent).toHaveBeenCalledWith('demo submit', {
      product: 'media'
    })
  })

  test('tracks only a submitted URL', async () => {
    await fetchMedia(URL)
    expect(mocks.trackEvent).not.toHaveBeenCalled()
  })

  test('a saved example needs no request and drops the one in flight', async () => {
    let resolve
    mocks.fetchApi.mockImplementationOnce(
      () => new Promise(_resolve => (resolve = _resolve))
    )
    const older = fetchMedia(URL)
    const { signal } = mocks.fetchApi.mock.calls[0][1]

    fetchMedia(SAVED.url, { track: true })
    resolve(answer())
    await older

    expect(signal.aborted).toBe(true)
    expect(mocks.fetchApi).toHaveBeenCalledTimes(1)
    expect(state.setResult.mock.calls).toEqual([[SAVED]])
    expect(state.setIsLoading).toHaveBeenLastCalledWith(false)
    expect(state.setError).toHaveBeenLastCalledWith(null)
    expect(state.setNerdStats).toHaveBeenLastCalledWith(null)
    expect(mocks.trackEvent).not.toHaveBeenCalled()
  })

  test('cancels the request in flight when both kinds are off', async () => {
    const inFlight = new AbortController()
    state.abortRef.current = inFlight

    await fetchMedia(URL, {
      options: { ...DEFAULT_VALUES, video: false, audio: false },
      track: true
    })

    expect(inFlight.signal.aborted).toBe(true)
    expect(mocks.fetchApi).not.toHaveBeenCalled()
    expect(mocks.trackEvent).not.toHaveBeenCalled()
    expect(state.setIsLoading.mock.calls).toEqual([[false]])
    expect(state.setResult).not.toHaveBeenCalled()
  })

  test('a saved url is read live when the response is wanted', async () => {
    await fetchMedia(SAVED.url, { needsResponseDetails: true })
    expect(mocks.fetchApi).toHaveBeenCalledTimes(1)
  })
})
