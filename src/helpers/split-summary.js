const LEAD_MAX_LENGTH = 190
const LEAD_MIN_LENGTH = 40

const BOUNDARY_REGEX = /[.!?]\s+(?=[A-Z])|:\s+/g

const capitalize = value => value.charAt(0).toUpperCase() + value.slice(1)

export const splitSummary = (summary = '') => {
  if (summary.length <= LEAD_MAX_LENGTH) return { lead: summary, details: '' }

  const boundary = [...summary.matchAll(BOUNDARY_REGEX)].find(
    ({ index }) => index >= LEAD_MIN_LENGTH
  )
  if (!boundary) return { lead: summary, details: '' }

  const [separator] = boundary
  const punctuation = separator.startsWith(':') ? '.' : separator[0]

  return {
    lead: summary.slice(0, boundary.index) + punctuation,
    details: capitalize(summary.slice(boundary.index + separator.length))
  }
}
