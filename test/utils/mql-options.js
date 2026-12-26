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

const singleOptions = values =>
  Object.entries(values).flatMap(([name, list]) =>
    list.map(value => ({ [name]: value }))
  )

export const OPTIONS = singleOptions(OPTION_VALUES)

export const PAIRS_TIMEOUT = 60_000

export const pairsOfOptions = (extraValues = {}) => {
  const all = singleOptions({ ...extraValues, ...OPTION_VALUES })
  return all.flatMap((first, index) =>
    all.slice(index).map(second => ({ ...first, ...second }))
  )
}

const isEmpty = value =>
  value !== null && typeof value === 'object' && Object.keys(value).length === 0

const fullSpellingOf = (name, value) => {
  if (name === 'insights' && (value === true || isEmpty(value))) {
    return { insights: { technologies: true, lighthouse: true } }
  }
  if (['markdown', 'text'].includes(name) && value) {
    return {
      data: { [name]: { ...(value === true ? {} : value), attr: name } }
    }
  }
  if (name !== 'data' && isEmpty(value)) return { [name]: true }
}

const spellingsOf = options =>
  Object.entries(options).reduce(
    (spellings, [name, value]) =>
      [{ [name]: value }, fullSpellingOf(name, value)]
        .filter(Boolean)
        .flatMap(option =>
          spellings.map(spelling => ({
            ...spelling,
            ...option,
            ...(option.data && { data: { ...spelling.data, ...option.data } })
          }))
        ),
    [{}]
  )

const SENT_ONLY_WHEN_ON = /^(insights\.\w+|palette|markdown|text)$/
const META = /^meta(\.|$)/
const PICKS_THE_RESPONSE = /^(filter|embed)$/
const BELONGS_TO_ONE_CALL = /^(screenshot|pdf|insights|iframe|palette)(\.|$)/

export const paramsOf = url => {
  const { searchParams } = new URL(url)
  return Object.fromEntries(
    [...searchParams.keys()].map(name => [
      name,
      searchParams.getAll(name).join()
    ])
  )
}

const comparable = (params, comparesMeta) => {
  const entries = Object.entries(params)
    .filter(
      ([name, value]) =>
        !PICKS_THE_RESPONSE.test(name) &&
        !META.test(name) &&
        !(SENT_ONLY_WHEN_ON.test(name) && value === 'false')
    )
    .map(([name, value]) => [name, name === 'function' ? 'function' : value])
  const meta = Object.entries(params).filter(([name]) => META.test(name))
  return Object.fromEntries([
    ...entries,
    ...(comparesMeta ? (meta.length > 0 ? meta : [['meta', 'true']]) : [])
  ])
}

const client = createClient()

const differencesFrom = (expected, sent) =>
  Object.keys(Object.assign({}, expected, ...sent)).filter(name => {
    const values = sent
      .map(params => params[name])
      .filter(value => value !== undefined || !BELONGS_TO_ONE_CALL.test(name))
    return values.length === 0 || values.some(value => value !== expected[name])
  })

export const namesThatDiffer = ({ url, options, requests, comparesMeta }) => {
  const sent = requests.map(params => comparable(params, comparesMeta))
  let shortest
  for (const spelling of spellingsOf(options)) {
    const expected = comparable(
      paramsOf(client.apiUrl(url, spelling)),
      comparesMeta
    )
    const names = differencesFrom(expected, sent)
    if (names.length === 0) return names
    if (!shortest || names.length < shortest.length) shortest = names
  }
  return shortest
}
