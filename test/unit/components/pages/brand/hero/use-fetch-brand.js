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

const { useFetchBrand } = await import(
  '../../../../../../src/components/pages/brand/hero/use-fetch-brand'
)
const { DEFAULT_VALUES } = await import(
  '../../../../../../src/components/pages/brand/hero/brand-options'
)

const URL = 'https://example.com'
const BRAND = { colorScheme: 'light', logo: null }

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

const success = () => answer({ data: { brand: BRAND } })

let root
let fetchBrand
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
    fetchBrand = useFetchBrand(state)
    return null
  }
  root = createHeadlessRoot({ window: { AbortController } })
  await act(async () => root.render(createElement(Probe)))
})

afterEach(async () => {
  await act(async () => root.unmount())
  vi.unstubAllGlobals()
})

describe('useFetchBrand', () => {
  test('stores the brand with the groups it asked for', async () => {
    await fetchBrand(URL, {
      options: { ...DEFAULT_VALUES, logo: false, dark: true }
    })
    expect(state.setResult).toHaveBeenCalledWith({
      url: URL,
      brand: BRAND,
      groups: ['colors', 'typography', 'components', 'layout']
    })
    expect(state.setNerdStats).toHaveBeenLastCalledWith(
      expect.objectContaining({
        response: JSON.stringify({ brand: BRAND }, null, 2)
      })
    )
    expect(state.setIsLoading.mock.calls).toEqual([[true], [false]])
  })

  test('cancels the request in flight when every group is off', async () => {
    const inFlight = new AbortController()
    state.abortRef.current = inFlight
    const noGroups = {
      ...DEFAULT_VALUES,
      logo: false,
      colors: false,
      typography: false,
      components: false,
      layout: false
    }

    await fetchBrand(URL, { options: noGroups, track: true })

    expect(inFlight.signal.aborted).toBe(true)
    expect(mocks.fetchApi).not.toHaveBeenCalled()
    expect(mocks.trackEvent).not.toHaveBeenCalled()
    expect(state.setIsLoading.mock.calls).toEqual([[false]])
    expect(state.setError).toHaveBeenLastCalledWith(null)
    expect(state.setNerdStats).toHaveBeenLastCalledWith(null)
    expect(state.setResult).not.toHaveBeenCalled()
  })

  test('falls back to the current options', async () => {
    await fetchBrand(URL)
    expect(mocks.fetchApi.mock.calls[0][0]).toBe(
      `url=${encodeURIComponent(URL)}&meta=false&brand`
    )
    expect(state.setResult.mock.calls[0][0].groups).toHaveLength(5)
  })

  test('tracks only a submitted URL', async () => {
    await fetchBrand(URL)
    expect(mocks.trackEvent).not.toHaveBeenCalled()
    await fetchBrand(URL, { track: true })
    expect(mocks.trackEvent).toHaveBeenCalledWith('demo submit', {
      product: 'brand'
    })
  })

  test('a newer request aborts the older one and ignores its answer', async () => {
    const first = deferred()
    const second = deferred()
    mocks.fetchApi
      .mockImplementationOnce(() => first.promise)
      .mockImplementationOnce(() => second.promise)

    const older = fetchBrand(URL)
    const olderSignal = mocks.fetchApi.mock.calls[0][1].signal
    const newer = fetchBrand('https://newer.example')
    expect(olderSignal.aborted).toBe(true)

    first.resolve(success())
    await older
    expect(state.setResult).not.toHaveBeenCalled()
    expect(state.setIsLoading.mock.calls).toEqual([[true], [true]])

    second.resolve(success())
    await newer
    expect(state.setResult).toHaveBeenCalledTimes(1)
    expect(state.setResult.mock.calls[0][0].url).toBe('https://newer.example')
  })

  test('an API error is shown with its message', async () => {
    mocks.fetchApi = async () =>
      answer({ code: 'EFATAL', message: 'boom' }, { ok: false, status: 500 })
    await fetchBrand(URL)
    expect(state.setError).toHaveBeenLastCalledWith({
      code: 'EFATAL',
      message: 'boom'
    })
    expect(state.setResult).not.toHaveBeenCalled()
  })

  test('a null brand means the URL has no HTML page', async () => {
    mocks.fetchApi = async () => answer({ data: { brand: null } })
    await fetchBrand(URL)
    expect(state.setError.mock.lastCall[0].message).toBe(
      'This URL has no HTML page to read a design from.'
    )
    expect(state.setResult).not.toHaveBeenCalled()
  })

  test.each([null, {}])(
    'an unreadable body %o is not blamed on the page',
    async json => {
      mocks.fetchApi = async () => answer(json)
      await fetchBrand(URL)
      expect(state.setError.mock.lastCall[0].message).toBe(
        'The response could not be read. Try again.'
      )
      expect(state.setResult).not.toHaveBeenCalled()
    }
  )

  test('a network failure is shown', async () => {
    mocks.fetchApi = async () => {
      throw new Error('offline')
    }
    await fetchBrand(URL)
    expect(state.setError.mock.lastCall[0].message).toBe('offline')
    expect(state.setIsLoading).toHaveBeenLastCalledWith(false)
  })

  test('an AbortError stays silent', async () => {
    mocks.fetchApi = async () => {
      throw Object.assign(new Error('aborted'), { name: 'AbortError' })
    }
    await fetchBrand(URL)
    expect(state.setError.mock.calls).toEqual([[null]])
  })

  test('a failure after the request was aborted stays silent', async () => {
    const pending = deferred()
    mocks.fetchApi = () => pending.promise
    const request = fetchBrand(URL)
    state.abortRef.current.abort()
    pending.reject(new Error('late'))
    await request
    expect(state.setError.mock.calls).toEqual([[null]])
  })
})
