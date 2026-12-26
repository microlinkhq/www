const ELLIPSIS = '…'
const REMAINING_ITEMS = /^… (\d+) more$/

const matchesText = (actual, excerpt) =>
  excerpt.endsWith(ELLIPSIS)
    ? typeof actual === 'string' &&
    actual.startsWith(excerpt.slice(0, -ELLIPSIS.length))
    : actual === excerpt

const matchesList = (actual, excerpt) => {
  if (!Array.isArray(actual)) return false
  const remaining = REMAINING_ITEMS.exec(excerpt.at(-1))
  const shown = remaining ? excerpt.slice(0, -1) : excerpt
  const total = shown.length + Number(remaining?.[1] ?? 0)
  return (
    actual.length === total &&
    shown.every((item, index) => matchesExcerpt(actual[index], item))
  )
}

const matchesHeaders = (actual, { date, ...stableHeaders }) =>
  (date === undefined || actual?.date !== undefined) &&
  matchesObject(actual, stableHeaders)

const matchesObject = (actual, excerpt) =>
  Object.entries(excerpt).every(([key, value]) => {
    const matches = key === 'headers' ? matchesHeaders : matchesExcerpt
    return matches(actual?.[key], value)
  })

export const matchesExcerpt = (actual, excerpt) => {
  if (typeof excerpt === 'string') return matchesText(actual, excerpt)
  if (Array.isArray(excerpt)) return matchesList(actual, excerpt)
  if (excerpt && typeof excerpt === 'object') {
    return matchesObject(actual, excerpt)
  }
  return actual === excerpt
}
