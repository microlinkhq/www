import {
  embedProviderSlug,
  isEmbedIndexable
} from '../components/pages/embed-url/indexable.js'

// Drop embed-url provider pages we deliberately keep out of the index
// (noindex, follow) so the sitemap never sends Google a conflicting signal.
// The hub (/tools/embed-url) and any non-provider page pass through untouched.
const isSitemapAllowed = pagePath => {
  const provider = embedProviderSlug(pagePath)
  return !provider || isEmbedIndexable(provider)
}

const toRoute = slug =>
  slug.length > 1 && slug.endsWith('/') ? slug.slice(0, -1) : slug

const contentDates = mdxPages =>
  new Map(
    mdxPages.flatMap(({ node }) => {
      const slug = node.fields?.slug
      const lastmod = node.fields?.lastmod || node.frontmatter?.date
      return slug && lastmod ? [[toRoute(slug), lastmod]] : []
    })
  )

const pageFileRoute = ({ relativeDirectory, name }) => {
  const segments = [
    relativeDirectory.replace(/\\/g, '/'),
    name === 'index' ? '' : name
  ]
  return `/${segments.filter(Boolean).join('/')}`
}

const pageFileDates = pageFiles =>
  new Map(
    pageFiles.flatMap(file => {
      const lastmod = file.fields?.lastmod || file.mtime
      return lastmod ? [[pageFileRoute(file), lastmod]] : []
    })
  )

export const sitemapPages = ({ allSitePage, allMdx, allFile }) => {
  const fromContent = contentDates(allMdx.edges)
  const fromPageFile = pageFileDates(allFile.nodes)

  return allSitePage.nodes.flatMap(page => {
    if (!isSitemapAllowed(page.path)) return []
    const lastmod =
      fromContent.get(page.path) || fromPageFile.get(page.path) || null
    return { ...page, lastmod }
  })
}
