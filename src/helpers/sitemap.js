import microlink from './microlink'

const SITEMAP_FILE = /\.(?:xml|txt)(?:\.gz)?$/i

export const toSiteUrl = url => {
  const { origin, pathname } = new URL(url)
  return SITEMAP_FILE.test(pathname) ? url : origin
}

export const toPathPattern = value => {
  const pattern = value.trim()
  return !pattern || pattern.startsWith('/') ? pattern : `/${pattern}`
}

export const fetchSitemap = async (url, { include, subdomains, cursor }) => {
  const options = {
    ...(include && { include }),
    ...(subdomains && { subdomains }),
    ...(cursor && { cursor })
  }
  const { data } = await microlink.request(url, {
    sitemap: Object.keys(options).length > 0 ? options : true
  })
  return data.sitemap
}

const withoutRepeats = errors => [
  ...new Map(errors.map(error => [JSON.stringify(error), error])).values()
]

export const joinAnswers = (previous, next) => ({
  ...next,
  pages: [...previous.pages, ...next.pages],
  errors: withoutRepeats([...previous.errors, ...next.errors])
})
