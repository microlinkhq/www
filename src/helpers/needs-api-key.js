const KEYED_OPTIONS = [
  'function',
  'network',
  'prompt',
  'cacheKey',
  'headers',
  'proxy',
  'filename',
  'staleTtl'
]

const INJECTED_OPTIONS = ['scripts', 'modules']

const INJECTED_OPTION_PATHS = [
  [],
  ['screenshot'],
  ['screenshot', 'animated'],
  ['pdf'],
  ['insights', 'lighthouse']
]

const KEYED_LIGHTHOUSE_SETTINGS = ['emulatedUserAgent', 'extraHeaders']

const DEFAULT_TTLS = ['24h', '1d', 24 * 60 * 60 * 1000]

const INTEGRATION_HOSTNAME = /(?:^|\.)microlink\.google$/

const AMAZON_STORE_HOSTNAME =
  /^(?:www\.|smile\.|m\.)?amazon\.(?:com?\.)?[a-z]+$/

const AMAZON_HOME_STORE_HOSTNAME = /amazon\.com$/

const hostnameOf = url => {
  try {
    return new URL(url).hostname
  } catch {
    return ''
  }
}

const isKeyedSite = url => {
  const hostname = hostnameOf(url)
  return (
    INTEGRATION_HOSTNAME.test(hostname) ||
    (AMAZON_STORE_HOSTNAME.test(hostname) &&
      !AMAZON_HOME_STORE_HOSTNAME.test(hostname))
  )
}

const isSet = value => value !== undefined && value !== null && value !== false

const valueAt = (options, path) =>
  path.reduce((value, name) => value?.[name], options)

const hasAny = (options, names) => names.some(name => isSet(options?.[name]))

const isPlainObject = value =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const dropsDuplicates = ({ type }) =>
  Array.isArray(type) &&
  type[0] === 'image' &&
  String(type[1]?.dedupe) === 'true'

const LOOKS_LIKE_A_FUNCTION =
  /^\s*(\(|async\s*\(|(async\s+)?function\b[\p{ID_Continue}$*\s]*\(|(async\s+)?[\p{ID_Continue}$]+\s*=>)/u

const runsOwnFunction = ({ type }) => {
  const [name] = [type].flat()
  return (
    typeof name === 'function' ||
    (typeof name === 'string' && LOOKS_LIKE_A_FUNCTION.test(name))
  )
}

const hasKeyedRule = rules =>
  isPlainObject(rules) &&
  Object.values(rules)
    .flat()
    .some(
      rule =>
        isPlainObject(rule) &&
        (rule.evaluate !== undefined ||
          dropsDuplicates(rule) ||
          runsOwnFunction(rule) ||
          hasKeyedRule(rule.attr))
    )

export const needsApiKey = (options = {}) =>
  isKeyedSite(options.url) ||
  hasAny(options, KEYED_OPTIONS) ||
  (isSet(options.ttl) && !DEFAULT_TTLS.includes(options.ttl)) ||
  INJECTED_OPTION_PATHS.some(path =>
    hasAny(valueAt(options, path), INJECTED_OPTIONS)
  ) ||
  hasAny(options.insights?.lighthouse, KEYED_LIGHTHOUSE_SETTINGS) ||
  isSet(options.detach?.webhook) ||
  hasKeyedRule(options.data)

export const needsPaidPlan = options =>
  isSet(options.prompt) && !isSet(options.function)

export const usesApiKey = options =>
  Boolean(options.apiKey) || needsApiKey(options)
