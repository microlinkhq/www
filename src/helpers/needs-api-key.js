const KEYED_OPTIONS = [
  'function',
  'network',
  'prompt',
  'cacheKey',
  'headers',
  'proxy',
  'filename'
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

const isSet = value => value !== undefined && value !== null && value !== false

const valueAt = (options, path) =>
  path.reduce((value, name) => value?.[name], options)

const hasAny = (options, names) => names.some(name => isSet(options?.[name]))

const isPlainObject = value =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const evaluates = rules =>
  isPlainObject(rules) &&
  Object.values(rules)
    .flat()
    .some(
      rule =>
        isPlainObject(rule) &&
        (rule.evaluate !== undefined || evaluates(rule.attr))
    )

export const needsApiKey = (options = {}) =>
  hasAny(options, KEYED_OPTIONS) ||
  isSet(options.staleTtl) ||
  (isSet(options.ttl) && !DEFAULT_TTLS.includes(options.ttl)) ||
  INJECTED_OPTION_PATHS.some(path =>
    hasAny(valueAt(options, path), INJECTED_OPTIONS)
  ) ||
  hasAny(options.insights?.lighthouse, KEYED_LIGHTHOUSE_SETTINGS) ||
  isSet(options.detach?.webhook) ||
  evaluates(options.data)

export const usesApiKey = ({ apiKey, ...options } = {}) =>
  Boolean(apiKey) || needsApiKey(options)
