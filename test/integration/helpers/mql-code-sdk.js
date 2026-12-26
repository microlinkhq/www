import createClient from 'microlink.io'
import { helpText } from 'microlink.io/cli'
import { afterEach, describe, expect, test, vi } from 'vitest'

import { sdkCall } from '../../../src/helpers/mql-code.js'

const URL_TO_REQUEST = 'https://example.com'

const PHONES = { selector: 'body', type: 'phone' }

const REQUESTS = {
  screenshot: own => ({ screenshot: own ?? true }),
  pdf: own => ({ pdf: own ?? true }),
  brand: own => ({ brand: own ?? true, meta: false }),
  embed: own => ({ iframe: own ?? true }),
  lighthouse: own => ({
    insights: { technologies: false, lighthouse: own ?? true }
  }),
  markdown: own => ({ data: { markdown: { attr: 'markdown', ...own } } }),
  html: own => ({ data: { html: { attr: 'html', ...own } } }),
  text: own => ({ data: { text: { attr: 'text', ...own } } }),
  emails: own => ({
    data: { emails: { selector: 'html', attr: 'html', type: 'email', ...own } }
  }),
  phones: own => ({ data: { phones: { ...PHONES, ...own } } }),
  links: own => ({
    data: { links: { selectorAll: 'a', attr: 'href', type: 'url', ...own } }
  }),
  images: own => ({
    data: { images: { selectorAll: 'img', attr: 'src', type: 'url', ...own } }
  })
}

const optionsOf = method =>
  [
    ...helpText(method)
      .split('\nBrowser\n')[0]
      .split('--api-key')[0]
      .matchAll(/--(?:no-)?(\w+)/g)
  ].map(([, name]) => name)

const METHOD_OPTIONS = Object.keys(REQUESTS).flatMap(method =>
  optionsOf(method).map(name => [method, name])
)

const paramsOf = url => Object.fromEntries(new URL(url).searchParams)

const withoutMeta = ({ meta, ...params }) => params

const requestOf = options =>
  paramsOf(createClient().apiUrl(URL_TO_REQUEST, options))

const requestsOfSnippet = async options => {
  const requests = []
  vi.stubGlobal('fetch', async request => {
    requests.push(paramsOf(request.url))
    return Response.json({
      status: 'success',
      data: { insights: {}, iframe: {}, function: {} }
    })
  })
  const AsyncFunction = (async () => {}).constructor
  await new AsyncFunction('microlink', sdkCall(URL_TO_REQUEST, options))(
    createClient()
  )
  return requests
}

const sentBySnippet = async options => {
  const requests = await requestsOfSnippet(options)
  expect(requests).toHaveLength(1)
  return requests[0]
}

const methodOf = options =>
  sdkCall(URL_TO_REQUEST, options).match(/microlink\.(\w+)\(/)[1]

const expectSameRequest = async options => {
  const comparable =
    methodOf(options) === 'metadata' ? params => params : withoutMeta
  expect(comparable(await sentBySnippet(options))).toEqual(
    comparable(requestOf(options))
  )
}

const PRODUCT_VALUES = [true, {}, false, { unknown: 'a' }]

const OPTION_VALUES = {
  screenshot: [...PRODUCT_VALUES, { fullPage: true }],
  pdf: [...PRODUCT_VALUES, { format: 'A4' }],
  brand: [...PRODUCT_VALUES, { logo: true }],
  iframe: [...PRODUCT_VALUES, { maxWidth: 300 }],
  video: PRODUCT_VALUES,
  audio: PRODUCT_VALUES,
  network: [true, 'xhr', false],
  insights: [
    ...PRODUCT_VALUES,
    { technologies: true },
    { lighthouse: true },
    { lighthouse: { output: 'html' } },
    { lighthouse: { preset: 'desktop' } },
    { technologies: false, lighthouse: true },
    { technologies: false, lighthouse: false },
    { technologies: true, lighthouse: true },
    { technologies: true, unknown: 'a' }
  ],
  data: [
    {},
    { title: { selector: 'h1' } },
    { title: { selector: 'h1' }, text: { selector: 'p' } },
    { markdown: { attr: 'markdown' } },
    { phones: PHONES },
    { phones: { ...PHONES, type: ['phone', { country: 'US' }] } },
    { links: { selectorAll: 'a', attr: 'href', type: 'url' } }
  ],
  markdown: [true, false, { selector: 'main' }],
  text: [true, false],
  html: [true],
  function: ['() => 1'],
  meta: [true, false, { title: true }],
  palette: [true, false],
  viewport: [{ width: 1280 }],
  headers: [{ accept: 'a' }],
  filter: ['title'],
  embed: ['screenshot.url'],
  ttl: ['1d'],
  ...Object.fromEntries(
    METHOD_OPTIONS.map(([, name]) => [name, ['a']]).filter(
      ([name]) => name !== 'palette'
    )
  )
}

const OPTIONS = Object.entries(OPTION_VALUES).flatMap(([name, values]) =>
  values.map(value => ({ [name]: value }))
)

const isEmpty = value =>
  value !== null && typeof value === 'object' && Object.keys(value).length === 0

const withFullSpelling = ({ markdown, text, ...options }) => {
  const enabled = Object.entries(options).map(([name, value]) => {
    if (name === 'insights' && (value === true || isEmpty(value))) {
      return [name, { technologies: true, lighthouse: true }]
    }
    return [name, name !== 'data' && isEmpty(value) ? true : value]
  })
  const rules = Object.entries({ markdown, text })
    .filter(([, value]) => value)
    .map(([attr, value]) => [attr, { ...(value === true ? {} : value), attr }])
  return {
    ...Object.fromEntries(enabled),
    data: { ...Object.fromEntries(rules), ...options.data }
  }
}

const SENT_ONLY_WHEN_ON = /^(insights\.\w+|palette|markdown|text)$/
const PICKS_THE_RESPONSE = /^(filter|embed)$/

const comparableEntries = (params, sendsMeta) =>
  Object.entries(params)
    .filter(
      ([name, value]) =>
        !PICKS_THE_RESPONSE.test(name) &&
        !(SENT_ONLY_WHEN_ON.test(name) && value === 'false') &&
        !(name.startsWith('meta') && (!sendsMeta || value === 'true'))
    )
    .map(([name, value]) => [name, name === 'function' ? 'function' : value])

const differencesOf = async options => {
  const sendsMeta = methodOf(options) === 'metadata'
  const paramsBySpelling = [options, withFullSpelling(options)].map(spelling =>
    Object.fromEntries(comparableEntries(requestOf(spelling), sendsMeta))
  )
  const sent = {}
  for (const request of await requestsOfSnippet(options)) {
    for (const [name, value] of comparableEntries(request, sendsMeta)) {
      sent[name] = [...new Set([...(sent[name] ?? []), value])]
    }
  }
  const names = new Set([sent, ...paramsBySpelling].flatMap(Object.keys))
  return [...names].filter(
    name =>
      !paramsBySpelling.some(
        params => String(params[name]) === String(sent[name])
      )
  )
}

afterEach(() => vi.unstubAllGlobals())

describe('the JavaScript example sends the same request as the API example', () => {
  test('reads the options of every method', () => {
    for (const method of Object.keys(REQUESTS)) {
      expect(optionsOf(method), method).not.toHaveLength(0)
    }
  })

  test.each(METHOD_OPTIONS)('%s with its own %s', async (method, name) => {
    const options = REQUESTS[method]({ [name]: 'a' })
    await expectSameRequest(options)
  })

  test.each(METHOD_OPTIONS)(
    '%s next to a top-level %s',
    async (method, name) => {
      for (const own of [undefined, { [name]: 'a' }]) {
        for (const shared of [
          { [name]: 'b' },
          { [name]: { nested: 'b' } },
          { [`${name}.nested`]: 'b' }
        ]) {
          const options = { ...REQUESTS[method](own), ...shared }
          await expectSameRequest(options)
        }
      }
    }
  )

  test.each(Object.keys(REQUESTS))(
    '%s keeps its method next to other options',
    async method => {
      const options = { ...REQUESTS[method](), viewport: { width: 1280 } }
      expect(methodOf(options)).toBe(method)
      await expectSameRequest(options)
    }
  )

  test.each([
    [{ screenshot: { clip: { x: 0, y: 600 } } }],
    [{ pdf: { unknown: 'a' } }],
    [{ iframe: { unknown: 'a' } }],
    [{ brand: { unknown: 'a' }, meta: false }],
    [{ video: { unknown: 'a' } }],
    [{ audio: { unknown: 'a' } }],
    [{ insights: { lighthouse: { preset: 'desktop' } } }],
    [{ insights: { technologies: { unknown: 'a' } } }],
    [{ screenshot: true, pdf: true, palette: true }],
    [{ insights: true, output: 'html' }],
    [{ insights: {}, output: 'html' }],
    [{ insights: { technologies: false, lighthouse: false } }],
    [{ insights: { lighthouse: false } }],
    [{ insights: { unknown: 'a' } }],
    [{ insights: { technologies: true, unknown: 'a' } }],
    [{ screenshot: { clip: 'a' }, meta: { title: true } }]
  ])('no method can send %j', async options => {
    expect(methodOf(options)).toBe('metadata')
    await expectSameRequest(options)
  })

  test.each([
    [{ meta: false }],
    [{ meta: { title: true, author: true } }],
    [{ meta: { image: false } }],
    [{ meta: false, palette: true }],
    [{ meta: { title: true }, brand: true }]
  ])('metadata keeps the meta of %j', async options => {
    expect(methodOf(options)).toBe('metadata')
    await expectSameRequest(options)
  })

  test.each([
    [{ phones: { ...PHONES, type: ['phone', { country: 'US' }] } }, 'phones'],
    [{ phones: { ...PHONES, type: { 0: 'phone' } } }, 'extract'],
    [{ phones: { ...PHONES, type: ['phone', {}, 'a'] } }, 'extract'],
    [{ toString: { selector: 'a' } }, 'extract']
  ])('%j uses %s', async (data, method) => {
    expect(methodOf({ data })).toBe(method)
    await expectSameRequest({ data })
  })

  test('a top-level country does not replace the country of the rule', async () => {
    const data = {
      phones: { ...PHONES, type: ['phone', { country: 'US' }] }
    }
    const options = { data, country: 'FR' }
    expect(methodOf(options)).toBe('extract')
    await expectSameRequest(options)
  })

  test('every pair of options', async () => {
    const wrong = []
    for (const [index, first] of OPTIONS.entries()) {
      for (const second of OPTIONS.slice(index)) {
        const options = { ...first, ...second }
        const names = await differencesOf(options)
        if (names.length > 0) {
          wrong.push(`${JSON.stringify(options)}: ${names}`)
        }
      }
    }
    expect(wrong).toEqual([])
  })
})
