import { PARSE_RULES, PROMPTS, parseLocal } from './constants'

const EXTRA_ACTION_VERBS = ['fetch']

const ACTION_VERBS = [
  ...new Set([
    ...Object.values(PROMPTS).map(prompt => prompt.split(' ')[0]),
    ...EXTRA_ACTION_VERBS
  ])
].join('|')

const ACTION_PATTERNS = Object.fromEntries(
  PARSE_RULES.map(([vertical, { source }]) => [
    vertical,
    [
      new RegExp(`\\b${PROMPTS[vertical]}\\b`, 'i'),
      new RegExp(
        `(?:\\b(?:${ACTION_VERBS})\\s+(?:(?:an?|the)\\s+)?)?(?:${source})\\w*`,
        'i'
      )
    ]
  ])
)

const URL_MASK = '|'

const rangeOf = (type, start, text) => ({
  type,
  start,
  end: start + text.length
})

const findUrl = text => {
  const { raw } = parseLocal(text)
  return raw ? rangeOf('url', text.indexOf(raw), raw) : null
}

const findAction = (text, vertical, url) => {
  const searchable = url
    ? text.slice(0, url.start) +
    URL_MASK.repeat(url.end - url.start) +
    text.slice(url.end)
    : text
  const match = ACTION_PATTERNS[vertical]
    .map(pattern => pattern.exec(searchable))
    .find(Boolean)
  if (!match) return null
  const action = rangeOf('action', match.index, match[0])
  const overlapsUrl = url && action.start < url.end && url.start < action.end
  return overlapsUrl ? null : action
}

export const promptSegments = (text, vertical) => {
  const url = findUrl(text)
  const ranges = [url, findAction(text, vertical, url)]
    .filter(Boolean)
    .sort((a, b) => a.start - b.start)

  const segments = []
  let cursor = 0
  for (const { type, start, end } of ranges) {
    segments.push({ type: 'text', text: text.slice(cursor, start) })
    segments.push({ type, text: text.slice(start, end) })
    cursor = end
  }
  segments.push({ type: 'text', text: text.slice(cursor) })
  return segments.filter(segment => segment.text)
}
