import { VERTICALS } from '../components/patterns/UseCaseStory/registry/verticals.js'
import { toMarkdownPath } from './page-markdown.js'

const SITE_URL = 'https://microlink.io'

const HEADING = '# Microlink'

const SUMMARY =
  '> Turn any website into data. APIs for link previews, screenshots, PDF generation, and web scraping.'

const MACHINE_READABLE = `## Machine-readable

- [OpenAPI](https://microlink.io/openapi.json): Microlink API specification
- [API catalog](https://microlink.io/.well-known/api-catalog): RFC 9727 linkset of Microlink APIs
- [MCP server](https://registry.modelcontextprotocol.io/v0.1/servers/io.microlink%2Fmcp/versions/latest): Microlink MCP server in the official MCP Registry
- [Agent skills](https://microlink.io/.well-known/agent-skills/index.json): Agent skills discovery index
- [AI catalog](https://microlink.io/.well-known/ai-catalog.json): Agentic resource discovery manifest
- [auth.md](https://microlink.io/auth.md): How agents get and use a Microlink API key
- [Agent feedback](https://microlink.io/.well-known/agent-feedback.json): How agents report Microlink API problems`

const TITLE_SUFFIX = /\s+-\s+Microlink(\s+\w+)?$/

const SECTIONS = [
  ['/api', 'API overview'],
  ['/ai', 'AI overview'],
  ['/docs/api', 'API'],
  ['/docs/cards', 'Cards'],
  ['/docs/guides', 'Guides'],
  ['/docs/sdk', 'SDK'],
  ['/features', 'Features'],
  ['/use-cases/customers', 'Customer stories'],
  ['/use-cases/industries', 'Use cases by industry'],
  ...VERTICALS.map(({ slug, product }) => [
    `/use-cases/${slug}`,
    `Use cases: ${product}`
  ]),
  ['/use-cases', 'Use cases'],
  ['/alternative', 'Alternatives'],
  ['/integrations', 'Integrations'],
  ['/extensions', 'Extensions'],
  ['/skills', 'Skills'],
  ['/screenshot', 'Screenshot'],
  ['/tools', 'Tools'],
  ['/blog', 'Blog']
]

export const cleanTitle = title => title.replace(TITLE_SUFFIX, '').trim()

export const titleFromPathname = pathname => {
  const slug = pathname.split('/').filter(Boolean).pop()
  if (!slug) return 'Home'
  return slug
    .replace(/[-_]/g, ' ')
    .replace(/^./, character => character.toUpperCase())
}

export const sectionFor = pathname => {
  for (const [prefix, title] of SECTIONS) {
    if (pathname === prefix || pathname.startsWith(`${prefix}/`)) return title
  }
  return 'Pages'
}

export const toMarkdownUrl = pathname =>
  `${SITE_URL}/${toMarkdownPath(pathname)}`

export const pageLabel = ({ pathname, title }) =>
  title ? cleanTitle(title) : titleFromPathname(pathname)

const toEntry = ({ pathname, title, description }) => {
  const label = pageLabel({ pathname, title })
  const url = toMarkdownUrl(pathname)
  return `- [${label}](${url})${description ? `: ${description}` : ''}`
}

export const buildLlmsTxt = pages => {
  const grouped = new Map(SECTIONS.map(([, title]) => [title, []]))
  grouped.set('Pages', [])

  for (const page of pages.toSorted((a, b) =>
    a.pathname.localeCompare(b.pathname)
  )) {
    grouped.get(sectionFor(page.pathname)).push(toEntry(page))
  }

  const body = [...grouped]
    .flatMap(([title, entries]) =>
      entries.length > 0 ? `## ${title}\n\n${entries.join('\n')}` : []
    )
    .join('\n\n')

  return `${HEADING}\n\n${SUMMARY}\n\n${MACHINE_READABLE}\n\n${body}\n`
}
