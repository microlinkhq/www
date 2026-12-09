import React, { act } from 'react'
import { afterEach, describe, expect, test, vi } from 'vitest'

import FetchProvider, {
  applyFetchError,
  errorCopy,
  fetchErrorState,
  finishFetch
} from '../../../../src/components/patterns/FetchProvider'

import { mountInFakeDom } from '../../../utils/fake-dom'

vi.mock('helpers/demo-links', () => ({
  findDemoLinkByVariations: () => undefined
}))
vi.mock('components/hook/use-query-state', () => ({
  useQueryState: () => [{}, () => {}]
}))
vi.mock('helpers/microlink', () => ({
  default: { request: (...args) => globalThis.__microlinkRequest(...args) }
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

describe('FetchProvider cache', () => {
  const CACHED = { data: { title: 'cached' }, response: {} }
  const LIVE = { data: { title: 'live' }, response: { headers: {} } }
  let page

  const mountProvider = async () => {
    const network = vi.fn(async () => LIVE)
    vi.stubGlobal('__microlinkRequest', network)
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
  })

  test('a known URL is served from the cache', async () => {
    const { network, state } = await mountProvider()
    await act(async () =>
      state().doFetch('https://example.com', { syncQuery: false })
    )
    expect(network).not.toHaveBeenCalled()
    expect(state().data).toBe(CACHED.data)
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
