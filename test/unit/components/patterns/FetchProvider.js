import React, { act, createElement } from 'react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import FetchProvider, {
  applyFetchError,
  errorCopy,
  fetchErrorState,
  finishFetch
} from '../../../../src/components/patterns/FetchProvider'
import { createHeadlessRoot } from '../../../utils/headless-root'

import { mountInFakeDom } from '../../../utils/fake-dom'

vi.mock('helpers/demo-links', () => ({
  findDemoLinkByVariations: () => undefined
}))
vi.mock('components/hook/use-query-state', () => ({
  useQueryState: () => [globalThis.__query.value, globalThis.__query.set]
}))

vi.mock('helpers/microlink', () => ({
  default: { request: (...args) => globalThis.__request(...args) }
}))

describe('FetchProvider error copy', () => {
  test('shows the API description with a link to learn more', () => {
    expect(
      errorCopy({
        code: 'ERATE',
        description: 'Your daily rate limit has been reached.',
        more: 'https://microlink.io/erate'
      })
    ).toEqual({
      text: 'Your daily rate limit has been reached.',
      more: 'https://microlink.io/erate',
      linkText: 'Learn more.'
    })
  })

  test('shows the reason of the field that failed over the description', () => {
    expect(
      errorCopy({
        description: 'See the errors above to know why.',
        data: { url: 'The URL did not respond.' },
        more: 'https://microlink.io/eunreachable'
      })
    ).toEqual({
      text: 'The URL did not respond.',
      more: 'https://microlink.io/eunreachable',
      linkText: 'Learn more.'
    })
  })

  test('a reason with no description still links to learn more', () => {
    expect(errorCopy({ data: { url: 'No answer.' } }).linkText).toBe(
      'Learn more.'
    )
  })

  test('an error without a description asks to report the URL', () => {
    expect(errorCopy({ more: 'https://microlink.io/report' })).toEqual({
      text: 'The URL has something weird.',
      more: 'https://microlink.io/report',
      linkText: 'Report it.'
    })
    expect(errorCopy().text).toBe('The URL has something weird.')
    expect(
      errorCopy({ description: '', more: 'https://microlink.io/report' })
    ).toEqual({
      text: 'The URL has something weird.',
      more: 'https://microlink.io/report',
      linkText: 'Report it.'
    })
  })
})

describe('FetchProvider fetch settlement', () => {
  test('a superseded fetch does not settle, the current one does', () => {
    const apply = vi.fn()
    finishFetch(1, 2, apply)
    expect(apply).not.toHaveBeenCalled()
    finishFetch(2, 2, apply)
    expect(apply).toHaveBeenCalledTimes(1)
  })
})

describe('FetchProvider fetch failure', () => {
  test('a silent failure returns to the initial state and leaves the error', () => {
    const err = new Error('nope')
    const setStatus = vi.fn()
    const setError = vi.fn()
    expect(fetchErrorState(true, err)).toEqual({ status: 'initial' })
    applyFetchError(true, err, setStatus, setError)
    expect(setStatus).toHaveBeenCalledWith('initial')
    expect(setError).not.toHaveBeenCalled()
  })

  test('a failure the visitor can see keeps the error', () => {
    const err = new Error('nope')
    const setStatus = vi.fn()
    const setError = vi.fn()
    expect(fetchErrorState(false, err)).toEqual({ status: 'error', error: err })
    applyFetchError(false, err, setStatus, setError)
    expect(setStatus).toHaveBeenCalledWith('error')
    expect(setError).toHaveBeenCalledWith(err)
  })
})

describe('FetchProvider requests', () => {
  let root
  let doFetch

  const children = ({ doFetch: fetch }) => {
    doFetch = fetch
    return null
  }
  const mount = () =>
    act(async () => root.render(createElement(FetchProvider, null, children)))

  beforeEach(() => {
    globalThis.__query = {
      value: {},
      set: vi.fn(next => {
        globalThis.__query.value = { ...globalThis.__query.value, ...next }
      })
    }
    vi.stubGlobal(
      '__request',
      vi.fn(async () => ({ data: {}, response: {} }))
    )
    root = createHeadlessRoot()
  })

  afterEach(async () => {
    await act(async () => root.unmount())
    vi.unstubAllGlobals()
    delete globalThis.__query
  })

  test('fetches a submitted url once, not again from the query it writes', async () => {
    await mount()
    await act(async () => doFetch('https://stripe.com'))
    await mount()
    expect(globalThis.__query.set).toHaveBeenCalledWith({
      url: 'https://stripe.com'
    })
    expect(globalThis.__request).toHaveBeenCalledTimes(1)
  })

  test('fetches the url of the query once on load', async () => {
    globalThis.__query.value = { url: 'stripe.com' }
    await mount()
    await mount()
    expect(globalThis.__request).toHaveBeenCalledTimes(1)
    expect(globalThis.__request.mock.calls[0][0]).toBe('https://stripe.com')
  })

  test.each([
    ['a list', ['stripe.com', 'vercel.com']],
    ['an object', { a: 'stripe.com' }],
    ['a word', 'stripe']
  ])('does not fetch when the query url is %s', async (_, url) => {
    globalThis.__query.value = { url }
    await mount()
    expect(globalThis.__request).not.toHaveBeenCalled()
  })
})

describe('FetchProvider cache', () => {
  const CACHED = { data: { title: 'cached' }, response: {} }
  const LIVE = { data: { title: 'live' }, response: { headers: {} } }
  let page

  const mountProvider = async () => {
    const network = vi.fn(async () => LIVE)
    vi.stubGlobal('__request', network)
    globalThis.__query = { value: {}, set: () => {} }
    let state
    page = await mountInFakeDom(
      <FetchProvider fromCache={() => CACHED}>
        {fetchState => {
          state = fetchState
          return null
        }}
      </FetchProvider>
    )
    return { network, state: () => state }
  }

  afterEach(async () => {
    await page.unmount()
    vi.unstubAllGlobals()
    delete globalThis.__query
  })

  test('refuses to submit a list of urls', async () => {
    const { network, state } = await mountProvider()
    await act(async () => state().doFetch(['https://stripe.com']))
    expect(network).not.toHaveBeenCalled()
    expect(state().status).toBe('initial')
  })

  test('a known URL is served from the cache', async () => {
    const { network, state } = await mountProvider()
    await act(async () =>
      state().doFetch('https://example.com', { syncQuery: false })
    )
    expect(network).not.toHaveBeenCalled()
    expect(state().data).toBe(CACHED.data)
  })

  test('a failed request drops the response of the one before it', async () => {
    const { network, state } = await mountProvider()
    await act(async () =>
      state().doFetch('https://example.com', {
        syncQuery: false,
        skipCache: true
      })
    )
    expect(state().response).toBe(LIVE.response)
    network.mockRejectedValueOnce(
      Object.assign(new Error('fail'), { code: 'EFAIL' })
    )
    await act(async () =>
      state().doFetch('https://example.org', {
        syncQuery: false,
        skipCache: true
      })
    )
    expect(state().response).toEqual({})
  })

  test('skipCache asks the API, so the response carries its headers', async () => {
    const { network, state } = await mountProvider()
    await act(async () =>
      state().doFetch('https://example.com', {
        syncQuery: false,
        skipCache: true
      })
    )
    expect(network).toHaveBeenCalledTimes(1)
    expect(network.mock.calls[0][1]).not.toHaveProperty('skipCache')
    expect(state().data).toBe(LIVE.data)
    expect(state().response).toBe(LIVE.response)
  })
})
