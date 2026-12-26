import { vi } from 'vitest'

const okResponse = data => ({
  res: {
    ok: true,
    status: 200,
    headers: new Headers({ 'x-cache-status': 'MISS' })
  },
  json: { status: 'success', data }
})

const failedResponse = (code, status) => ({
  res: { ok: false, status, headers: new Headers() },
  json: { status: 'fail', code, message: code }
})

export const stubApiRequests = () => {
  const requests = []
  vi.stubGlobal(
    '__fetchApi',
    vi.fn(
      (query, { signal } = {}) =>
        new Promise((resolve, reject) => {
          const params = new URLSearchParams(query)
          requests.push({
            query,
            url: params.get('url'),
            scale: params.get('pdf.scale'),
            kind: params.has('data.html.attr') ? 'html' : 'markdown',
            signal,
            succeed: data => resolve(okResponse(data)),
            succeedWithoutHeaders: data => {
              const { res, json } = okResponse(data)
              resolve({ res: { ...res, headers: new Headers() }, json })
            },
            succeedWithoutBody: () => resolve({ ...okResponse(), json: null }),
            fail: (code = 'ERATE', status = 429) =>
              resolve(failedResponse(code, status)),
            reject
          })
        })
    )
  )
  vi.stubGlobal('fetch', () => {
    throw new Error('unexpected network request')
  })
  return requests
}

export const stubMicrolinkRequests = () => {
  const requests = []
  vi.stubGlobal(
    '__microlinkRequest',
    vi.fn(
      (url, options) =>
        new Promise((resolve, reject) => {
          requests.push({
            url,
            options,
            succeed: data =>
              resolve({ data, response: { headers: new Headers() } }),
            reject
          })
        })
    )
  )
  return requests
}
