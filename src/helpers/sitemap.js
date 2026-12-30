import { isPartial } from 'microlink.io/sitemap'

import microlink from './microlink'

const SITEMAP_FILE = /\.(?:xml|txt)(?:\.gz)?$/i

export const toSiteUrl = url => {
  const { origin, pathname } = new URL(url)
  return SITEMAP_FILE.test(pathname) ? url : origin
}

const WEB_ORIGIN = /^https?:\/\/[^/?#]+/i
const QUERY_AND_HASH = /[?#].*$/

export const toPathPattern = value => {
  const pattern = value
    .trim()
    .replace(WEB_ORIGIN, '')
    .replace(QUERY_AND_HASH, '')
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

export { isPartial }

const LINKS = 'links'

export const isOnlyLinks = ({ source }) => source === LINKS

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
  source: isOnlyLinks(previous) ? next.source : previous.source,
  total: Math.max(previous.total, next.total),
  pages: [...previous.pages, ...next.pages],
  errors: withoutRepeats([...previous.errors, ...next.errors])
})
