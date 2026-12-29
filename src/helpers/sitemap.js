import microlink from './microlink'

const SITEMAP_FILE = /\.(?:xml|txt)(?:\.gz)?$/i

export const toSiteUrl = url => {
  const { origin, pathname } = new URL(url)
  return SITEMAP_FILE.test(pathname) ? url : origin
}

const WEB_ORIGIN = /^https?:\/\/[^/]+/i

export const toPathPattern = value => {
  const pattern = value.trim().replace(WEB_ORIGIN, '')
  return !pattern || pattern.startsWith('/') ? pattern : `/${pattern}`
}

export const fetchSitemap = async (
  url,
  { include, subdomains, cursor, force }
) => {
  const options = {
    ...(include && { include }),
    ...(subdomains && { subdomains }),
    ...(cursor && { cursor })
  }
  const { data } = await microlink.request(url, {
    sitemap: Object.keys(options).length > 0 ? options : true,
    ...(force && { force })
  })
  return data.sitemap
}

const TIMEOUT_CODE = /TIMEOUT$/

const OUT_OF_TIME = / in time\b| or more$/

export const MAX_ERRORS_PER_ANSWER = 100

const LEAST_SHARE_OF_TOTAL = 0.5

const isOutOfTime = ({ code, message }) =>
  code ? TIMEOUT_CODE.test(code) : OUT_OF_TIME.test(message)

const canHideErrors = errors =>
  errors.length >= MAX_ERRORS_PER_ANSWER && !errors.some(({ code }) => code)

export const isPartial = ({ total, errors }, highestTotal = 0) =>
  total < highestTotal * LEAST_SHARE_OF_TOTAL ||
  canHideErrors(errors) ||
  errors.some(isOutOfTime)

const isMoreComplete = (answer, other) =>
  answer.total > other.total ||
  (answer.total === other.total && answer.errors.length < other.errors.length)

export const mostComplete = (first, repeated, highestTotal = 0) =>
  !isPartial(repeated, Math.max(highestTotal, first.total)) ||
  isMoreComplete(repeated, first)
    ? repeated
    : first

const COUNT_AT_THE_END = /: [\d,]+(?: or more)?$/

const problemOf = ({ url, message }) =>
  `${url} ${message.replace(COUNT_AT_THE_END, '')}`

const withoutRepeats = errors => [
  ...new Map(errors.map(error => [problemOf(error), error])).values()
]

export const joinAnswers = (previous, next) => ({
  ...next,
  total: Math.max(previous.total, next.total),
  pages: [...previous.pages, ...next.pages],
  errors: withoutRepeats([...previous.errors, ...next.errors])
})
