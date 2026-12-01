const MAX_MARKDOWN_HISTORY = 20
const MAX_RESPONSE_MARKDOWN_LENGTH = 300

const RE_WWW_PREFIX = /^www\./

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
    ? { selectorAll, attr: 'markdown' }
    : { attr: 'markdown' }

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
        customSelector: options.customSelector,
        adblock: options.adblock,
        cache: options.cache,
        meta: options.meta,
        waitForLoad: options.waitForLoad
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
  customSelector: settings.customSelector || '',
  adblock: settings.adblock !== undefined ? settings.adblock : true,
  cache: settings.cache !== undefined ? settings.cache : true,
  meta: settings.meta !== undefined ? settings.meta : true,
  waitForLoad: settings.waitForLoad || false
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
