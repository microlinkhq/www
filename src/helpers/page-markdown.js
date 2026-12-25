export const DOCS_CONTENT_SELECTOR = '[data-docs-content]'
export const MAIN_CONTENT_SELECTOR = '#main-content'

const EXCLUDED = [
  /^\/(404(\.html)?|dev-404-page|offline-plugin-app-shell-fallback)(\/|$)/,
  /^\/tools\/embed-url\/.+/
]

export const isMarkdownPage = pathname =>
  !EXCLUDED.some(pattern => pattern.test(pathname))

const isDocsPage = pathname => pathname.startsWith('/docs/')

const PAGE_SELECTORS = [MAIN_CONTENT_SELECTOR, 'body']

export const contentSelectors = pathname =>
  isDocsPage(pathname)
    ? [DOCS_CONTENT_SELECTOR, ...PAGE_SELECTORS]
    : PAGE_SELECTORS

export const toMarkdownPath = pathname =>
  `${pathname.replace(/^\/+/, '').replace(/\/+$/, '') || 'index'}.md`

export const SITE_URL = 'https://microlink.io'

export const toMarkdownUrl = pathname =>
  `${SITE_URL}/${toMarkdownPath(pathname)}`

export const notFoundLinks = [
  { href: '/', label: 'Home' },
  { href: '/docs', label: 'Documentation' },
  {
    href: '/llms.txt',
    label: 'llms.txt',
    detail: 'index of every page as markdown'
  },
  {
    href: '/openapi.json',
    label: 'OpenAPI',
    detail: 'machine-readable API specification'
  },
  { href: '/sitemap.xml', label: 'Sitemap' }
]

const toAbsolute = href =>
  href === '/' ? `${SITE_URL}/` : `${SITE_URL}${href}`

export const notFoundMarkdown = `# Page not found

The page you’re looking for doesn’t exist or has been moved.

## Where to look next

${notFoundLinks
  .map(({ href, label, detail }) => {
    const note = detail ? `: ${detail}` : ''
    return `- [${label}](${toAbsolute(href)})${note}`
  })
  .join('\n')}
`
