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

const { conversionSnippets, useFetchConversion } = await import(
  '../../../../../../src/components/pages/file-conversion/hero/use-fetch-conversion'
)
const { DEFAULT_VALUES } = await import(
  '../../../../../../src/components/pages/file-conversion/hero/conversion-options'
)

const URL = 'https://example.com/file.docx'

const answer = data => ({
  res: { ok: true, status: 200, headers: new Headers() },
  json: { data }
})

const request = { format: 'html', options: DEFAULT_VALUES }

let root
let fetchConversion
let state

beforeEach(async () => {
  mocks.fetchApi = vi.fn(async () => answer({ html: '<p>Hi</p>' }))
  mocks.trackEvent = vi.fn()
  state = {
    abortRef: { current: null },
    setIsLoading: vi.fn(),
    setError: vi.fn(),
    setResult: vi.fn(),
    setNerdStats: vi.fn()
  }
  const Probe = () => {
    fetchConversion = useFetchConversion(state)
    return null
  }
  root = createHeadlessRoot({ window: { AbortController } })
  await act(async () => root.render(createElement(Probe)))
})

afterEach(async () => {
  await act(async () => root.unmount())
  vi.unstubAllGlobals()
})

describe('useFetchConversion', () => {
  test('stores the converted content of the asked format', async () => {
    await fetchConversion(URL, request)
    expect(mocks.fetchApi.mock.calls[0][0]).toBe(
      `url=${encodeURIComponent(URL)}&data.html.attr=html&meta=false`
    )
    expect(state.setResult).toHaveBeenCalledWith({
      url: URL,
      format: 'html',
      content: '<p>Hi</p>'
    })
  })

  test('tracks only a submitted URL', async () => {
    await fetchConversion(URL, request)
    expect(mocks.trackEvent).not.toHaveBeenCalled()
    await fetchConversion(URL, { ...request, track: true })
    expect(mocks.trackEvent).toHaveBeenCalledWith('demo submit', {
      product: 'file-conversion'
    })
  })

  test('a file that did not convert is reported', async () => {
    mocks.fetchApi = async () => answer({ html: null })
    await fetchConversion(URL, request)
    expect(state.setError.mock.lastCall[0].message).toBe(
      'This file could not be converted to the selected format.'
    )
    expect(state.setResult).not.toHaveBeenCalled()
    expect(state.setNerdStats.mock.calls).toEqual([[null]])
  })
})

describe('conversionSnippets', () => {
  test('carry the format and its options', () => {
    const snippets = conversionSnippets(URL, 'pdf', {
      ...DEFAULT_VALUES,
      landscape: true
    })
    expect(snippets.cURL).toContain('pdf.landscape=true')
  })
})
