const MAX_MARKDOWN_HISTORY = 20
const MAX_RESPONSE_MARKDOWN_LENGTH = 300

const RE_WWW_PREFIX = /^www\./

const MAX_EXCLUDE_SELECTORS = 50

export const DEFAULT_MARKDOWN_OPTIONS = {
  customSelector: '',
  excludeSelectors: '',
  adblock: true,
  cache: true,
  meta: true,
  toc: true,
  images: true,
  links: true,
  waitForLoad: false
}

const TRIM_TOGGLES = ['toc', 'images', 'links']

export const parseExcludeSelectors = value =>
  value
    .split(',')
    .map(selector => selector.trim())
    .filter(Boolean)
    .slice(0, MAX_EXCLUDE_SELECTORS)

export const hasNonDefaultOptions = options =>
  Object.entries(DEFAULT_MARKDOWN_OPTIONS).some(([name, value]) =>
    typeof value === 'string'
      ? (options[name] ?? '').trim() !== value
      : options[name] !== value
  )

const getTrimOptions = options => {
  const trim = {}
  const exclude = parseExcludeSelectors(options.excludeSelectors ?? '')
  if (exclude.length > 0) trim.exclude = exclude
  for (const name of TRIM_TOGGLES) {
    if (options[name] === false) trim[name] = false
  }
  return trim
}

const META_NOISE_KEYS = new Set([
  'image_url',
  'image_type',
  'image_size',
  'image_height',
  'image_width',
  'image_size_pretty',
  'logo_url',
  'logo_type',
  'logo_size',
  'logo_height',
  'logo_width',
  'logo_size_pretty'
])

export const stripNoisyMeta = md => {
  if (!md || typeof md !== 'string') return md
  const match = md.match(/^---\n([\s\S]*?)\n---\n/)
  if (!match) return md
  const filtered = match[1]
    .split('\n')
    .filter(line => {
      const key = line.split(':')[0]?.trim()
      return !META_NOISE_KEYS.has(key)
    })
    .join('\n')
  return `---\n${filtered}\n---\n${md.slice(match[0].length)}`
}

export const getConversionRequest = options => {
  const selectorAll = options.customSelector.trim()
  const dataRule = selectorAll
    ? { selectorAll, attr: 'markdown', ...getTrimOptions(options) }
    : { attr: 'markdown', ...getTrimOptions(options) }

  const mqlOpts = {
    meta: options.meta,
    data: { markdown: dataRule },
    adblock: options.adblock,
    force: !options.cache
  }

  if (options.waitForLoad) {
    mqlOpts.prerender = true
    mqlOpts.waitUntil = 'load'
  }

  return mqlOpts
}

export const stringifyTruncatedResponse = ({ status, data }) => {
  const truncatedData = { ...data }
  const markdown = Array.isArray(truncatedData.markdown)
    ? truncatedData.markdown.join('\n\n')
    : truncatedData.markdown || ''

  truncatedData.markdown =
    markdown.length > MAX_RESPONSE_MARKDOWN_LENGTH
      ? markdown.slice(0, MAX_RESPONSE_MARKDOWN_LENGTH) + '\u2026'
      : markdown

  return JSON.stringify({ status, data: truncatedData }, null, 2)
}

const toEntries = history => (Array.isArray(history) ? history : [])

export const prependHistoryEntry = (
  history,
  { id, markdown, nerdStats, mqlQuery, responseData, url, options }
) =>
  [
    {
      id,
      createdAt: Date.now(),
      markdown,
      nerdStats,
      mqlQuery,
      responseData,
      settings: {
        url,
        ...Object.fromEntries(
          Object.keys(DEFAULT_MARKDOWN_OPTIONS).map(name => [
            name,
            options[name]
          ])
        )
      }
    },
    ...toEntries(history)
  ].slice(0, MAX_MARKDOWN_HISTORY)

export const editHistoryEntry = (history, id, markdown) =>
  toEntries(history).map(entry =>
    entry.id === id ? { ...entry, markdown, edited: true } : entry
  )

export const removeHistoryEntry = (history, id) =>
  toEntries(history).filter(entry => entry.id !== id)

export const getHistoryOptions = settings => ({
  url: settings.url,
  ...Object.fromEntries(
    Object.entries(DEFAULT_MARKDOWN_OPTIONS).map(([name, value]) => [
      name,
      settings[name] ?? value
    ])
  )
})

export const getHistoryFilename = entry => {
  try {
    const hostname = new URL(entry.settings.url).hostname.replace(
      RE_WWW_PREFIX,
      ''
    )
    return `${hostname}.md`
  } catch {
    return 'markdown.md'
  }
}
