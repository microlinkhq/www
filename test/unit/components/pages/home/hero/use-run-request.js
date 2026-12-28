import React, { useRef } from 'react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import { SEARCH_EXAMPLE } from '../../../../../../src/data/google-examples'
import heroDemoRequests from '../../../../../../src/components/pages/home/hero-demo-requests'
import { derive } from '../../../../../../src/components/pages/home/hero/constants'
import { snapshotReq } from '../../../../../../src/components/pages/home/hero/requests'
import { useRunRequest } from '../../../../../../src/components/pages/home/hero/use-run-request'
import microlink from '../../../../../../src/helpers/microlink'
import { mountInFakeDom } from '../../../../../utils/fake-dom'

const { DEMO_URLS, REQUEST_OPTS, heroDemoPath } = heroDemoRequests

const LOADING_GRACE_MS = 150
const A_LONG_TIME_MS = 10 * 60 * 1000

const NOT_FOUND = { error: 'Not Found' }

const demoOf = vertical => ({ vertical, fullUrl: DEMO_URLS[vertical] })
const TYPED = { vertical: 'screenshot', fullUrl: 'https://typed.example' }
const apiUrlOf = ({ vertical, fullUrl }) =>
  microlink.apiUrl(fullUrl, REQUEST_OPTS[vertical])
const savedFor = demo => ({
  apiUrl: apiUrlOf(demo),
  body: { status: 'success', data: { title: `saved ${demo.vertical}` } },
  headers: { 'x-response-time': '12ms', 'server-timing': 'total;dur=123.4' }
})

const savedBody = demo => {
  const { apiUrl, body } = savedFor(demo)
  return { apiUrl, body }
}

let page
let published
let files
let live
let run
let takeOver

const Probe = () => {
  const reqId = useRef(0)
  run = useRunRequest({ reqId, setReq: req => published.push(req) })
  takeOver = () => {
    reqId.current += 1
  }
  return null
}

const deferred = () => {
  let settle
  const promise = new Promise((resolve, reject) => {
    settle = { resolve, reject }
  })
  return { promise, ...settle }
}

const statuses = () => published.map(({ status }) => status)

beforeEach(async () => {
  vi.useFakeTimers()
  published = []
  files = []
  live = []
  vi.spyOn(microlink, 'request').mockImplementation((url, opts) => {
    const request = { url, opts, ...deferred() }
    live.push(request)
    return request.promise
  })
  page = await mountInFakeDom(<Probe />, {
    window: {
      performance: globalThis.performance,
      setTimeout: globalThis.setTimeout,
      clearTimeout: globalThis.clearTimeout,
      fetch: path => {
        const file = { path, ...deferred() }
        files.push(file)
        return file.promise.then(json => ({
          ok: Boolean(json),
          json: () => Promise.resolve(json ?? NOT_FOUND)
        }))
      }
    }
  })
})

afterEach(async () => {
  await page.unmount()
  vi.restoreAllMocks()
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('running a demo', () => {
  test('answers from the saved file and never calls the API', async () => {
    const demo = demoOf('screenshot')
    run(demo)
    files[0].resolve(savedFor(demo))
    await page.wait(A_LONG_TIME_MS)
    expect(files.map(({ path }) => path)).toEqual([heroDemoPath('screenshot')])
    expect(statuses()).toEqual(['success'])
    expect(published[0]).toMatchObject({ D: demo, ...savedBody(demo) })
    expect(live).toEqual([])
  })

  test('downloads each saved file once', async () => {
    const demo = demoOf('pdf')
    run(demo)
    files[0].resolve(savedFor(demo))
    await page.wait(0)
    run(demo)
    await page.wait(0)
    expect(files).toHaveLength(1)
    expect(statuses()).toEqual(['success', 'success'])
  })

  test('shows loading only when the file is slow', async () => {
    const demo = demoOf('html')
    run(demo)
    await page.wait(LOADING_GRACE_MS - 1)
    expect(published).toEqual([])
    await page.wait(1)
    expect(statuses()).toEqual(['loading'])
    files[0].resolve(savedFor(demo))
    await page.wait(A_LONG_TIME_MS)
    expect(statuses()).toEqual(['loading', 'success'])
  })

  test.each([
    ['is missing', () => null],
    [
      'answers another request',
      demo => ({ ...savedFor(demo), apiUrl: 'https://api.microlink.io/?url=b' })
    ]
  ])(
    'fails without spending an API call when the file %s',
    async (_, fileFor) => {
      const demo = demoOf('text')
      run(demo)
      files[0].resolve(fileFor(demo))
      await page.wait(A_LONG_TIME_MS)
      expect(statuses()).toEqual(['error'])
      expect(live).toEqual([])
    }
  )

  test('a file that fails to download is asked for again on the next run', async () => {
    const demo = demoOf('audio')
    run(demo)
    files[0].reject(new Error('offline'))
    await page.wait(0)
    run(demo)
    files[1].resolve(savedFor(demo))
    await page.wait(0)
    expect(statuses()).toEqual(['error', 'success'])
  })

  test('drops a file that arrives after the visitor took over', async () => {
    const demo = demoOf('brand')
    run(demo)
    takeOver()
    files[0].resolve(savedFor(demo))
    await page.wait(A_LONG_TIME_MS)
    expect(published).toEqual([])
  })
})

describe('running the search demo', () => {
  const search = derive('search the web')

  test('answers with the bundled example when there is no saved file', async () => {
    run(search)
    await page.wait(LOADING_GRACE_MS)
    expect(statuses()).toEqual(['loading'])
    files[0].resolve(null)
    await page.wait(A_LONG_TIME_MS)
    expect(files.map(({ path }) => path)).toEqual([heroDemoPath('search')])
    expect(statuses()).toEqual(['loading', 'success'])
    expect(published[1].body.data).toEqual({
      query: SEARCH_EXAMPLE.query,
      results: SEARCH_EXAMPLE.payload
    })
    expect(live).toEqual([])
  })

  test('drops an answer that arrives after the visitor took over', async () => {
    run(search)
    takeOver()
    files[0].resolve(null)
    await page.wait(A_LONG_TIME_MS)
    expect(published).toEqual([])
  })

  test('answers from the saved file when there is one', async () => {
    const maps = derive('search google maps')
    run(maps)
    files[0].resolve(savedFor(maps))
    await page.wait(A_LONG_TIME_MS)
    expect(files.map(({ path }) => path)).toEqual([heroDemoPath('maps')])
    expect(statuses()).toEqual(['success'])
    expect(published[0].body).toEqual(savedFor(maps).body)
    expect(live).toEqual([])
  })
})

describe('running a typed URL', () => {
  test('sends one live request and shows its body and headers', async () => {
    run(TYPED)
    expect(statuses()).toEqual(['loading'])
    expect(live.map(({ url, opts }) => ({ url, opts }))).toEqual([
      { url: TYPED.fullUrl, opts: REQUEST_OPTS.screenshot }
    ])
    live[0].resolve({
      status: 'success',
      data: { title: 'live' },
      response: { headers: new Headers({ b: '2', a: '1' }) }
    })
    await page.wait(0)
    expect(statuses()).toEqual(['loading', 'success'])
    expect(published[1]).toMatchObject({
      apiUrl: apiUrlOf(TYPED),
      body: { status: 'success', data: { title: 'live' } },
      headerRows: [
        { k: 'a', v: '1' },
        { k: 'b', v: '2' }
      ]
    })
    expect(files).toEqual([])
  })

  test.each([
    ['status 429', { statusCode: 429 }],
    ['the ERATE code', { code: 'ERATE' }]
  ])(
    'a rate limit reported as %s is shown and never retried',
    async (_, err) => {
      run(TYPED)
      live[0].reject(Object.assign(new Error('slow down'), err))
      await page.wait(A_LONG_TIME_MS)
      expect(statuses()).toEqual(['loading', 'rate-limited'])
      expect(live).toHaveLength(1)
    }
  )

  test('too many requests in flight is an error, not a spent quota', async () => {
    run(TYPED)
    live[0].reject(
      Object.assign(new Error('Too many concurrent requests'), {
        statusCode: 429,
        code: 'ECONCURRENCY'
      })
    )
    await page.wait(0)
    expect(published[1]).toMatchObject({
      status: 'error',
      error: 'Too many concurrent requests'
    })
  })

  test('any other failure shows its message', async () => {
    run(TYPED)
    live[0].reject(
      Object.assign(new Error('The URL is not reachable'), { statusCode: 500 })
    )
    await page.wait(0)
    expect(published[1]).toMatchObject({
      status: 'error',
      error: 'The URL is not reachable'
    })
  })

  test('a failure on one field shows why, not the generic sentence', async () => {
    run(TYPED)
    live[0].reject(
      Object.assign(new Error('EUNREACHABLE, See the errors above.'), {
        statusCode: 424,
        code: 'EUNREACHABLE',
        description: 'See the errors above.',
        data: { url: 'The URL did not respond.' }
      })
    )
    await page.wait(0)
    expect(published[1].error).toBe('The URL did not respond.')
  })

  test('a failure that says nothing still says it failed', async () => {
    run(TYPED)
    live[0].reject(new Error(''))
    await page.wait(0)
    expect(published[1].error).toBe('The request could not be completed.')
  })

  test('drops an answer or a failure that arrives after the visitor took over', async () => {
    run(TYPED)
    takeOver()
    live[0].resolve({ status: 'success', response: null })
    run(TYPED)
    takeOver()
    live[1].reject(new Error('late'))
    await page.wait(A_LONG_TIME_MS)
    expect(statuses()).toEqual(['loading', 'loading'])
  })
})

test('a saved response keeps its body, sorted headers and server timing', () => {
  const demo = demoOf('screenshot')
  const req = snapshotReq(demo, savedFor(demo), 18)
  expect(req).toMatchObject({
    status: 'success',
    ...savedBody(demo),
    elapsedMs: 18,
    totalMs: 123.4,
    headerRows: [
      { k: 'server-timing', v: 'total;dur=123.4' },
      { k: 'x-response-time', v: '12ms' }
    ]
  })
  expect(req.bars).toHaveLength(1)
})
