import { sdkCall } from './mql-code'

export const FREE_FUNCTION_CODE_LIMIT = 1024

export const getSitemapUrls = `async ({ url }) => {
  // Discover sitemap URLs from this origin's robots.txt
  const { href: robotsUrl } = new URL('/robots.txt', url)
  const res = await fetch(robotsUrl)
  const body = res.ok ? await res.text() : ''
  const robotsParser = require('robots-parser')
  const sitemaps = robotsParser(robotsUrl, body).getSitemaps()

  // Walk nested sitemap indexes. \`fetcher\` is how each document is loaded.
  return require('xml-urls')(sitemaps, { fetcher: fetch })
}`

export const sitemapCardCode = siteUrl =>
  sdkCall(siteUrl, {
    function: getSitemapUrls
  })
