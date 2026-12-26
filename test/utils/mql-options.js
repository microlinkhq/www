import createClient from 'microlink.io'

export const PHONES = { selector: 'body', type: 'phone' }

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
  ttl: ['1d']
}

export const pairsOfOptions = (extraValues = {}) => {
  const all = Object.entries({ ...extraValues, ...OPTION_VALUES }).flatMap(
    ([name, values]) => values.map(value => ({ [name]: value }))
  )
  return all.flatMap((first, index) =>
    all.slice(index).map(second => ({ ...first, ...second }))
  )
}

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
const META = /^meta(\.|$)/
const PICKS_THE_RESPONSE = /^(filter|embed)$/

const comparableEntries = (params, sendsMeta) =>
  Object.entries(params)
    .filter(
      ([name, value]) =>
        !PICKS_THE_RESPONSE.test(name) &&
        !(SENT_ONLY_WHEN_ON.test(name) && value === 'false') &&
        (sendsMeta || !META.test(name)) &&
        !(name === 'meta' && value === 'true')
    )
    .map(([name, value]) => [name, name === 'function' ? 'function' : value])

export const paramsOf = url => Object.fromEntries(new URL(url).searchParams)

export const namesThatDiffer = ({ url, options, requests, sendsMeta }) => {
  const paramsBySpelling = [options, withFullSpelling(options)].map(spelling =>
    Object.fromEntries(
      comparableEntries(
        paramsOf(createClient().apiUrl(url, spelling)),
        sendsMeta
      )
    )
  )
  const sent = {}
  for (const request of requests) {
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
