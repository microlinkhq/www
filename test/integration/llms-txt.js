import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, test } from 'vitest'

import {
  buildLlmsTxt,
  cleanTitle,
  sectionFor,
  titleFromPathname,
  toMarkdownUrl
} from '../../src/helpers/llms-txt.js'

const PAGES = [
  {
    pathname: '/docs/api/basics/cache',
    title: 'Microlink API: cache - Microlink Docs',
    description: 'Optimize API performance.'
  },
  {
    pathname: '/pricing',
    title: 'Pricing - Microlink',
    description: 'Simple, predictable pricing.'
  },
  { pathname: '/', title: 'Microlink | Web scraping API for AI agents' },
  {
    pathname: '/blog/some-post',
    title: 'Some post - Microlink',
    description: 'A post.'
  }
]

const content = buildLlmsTxt(PAGES)

describe('cleanTitle', () => {
  test('drops the site name', () => {
    expect(cleanTitle('Pricing - Microlink')).toBe('Pricing')
    expect(cleanTitle('Microlink API: cache - Microlink Docs')).toBe(
      'Microlink API: cache'
    )
    expect(cleanTitle('What is a headless browser? - Microlink Blog')).toBe(
      'What is a headless browser?'
    )
  })

  test('leaves a title that does not carry it', () => {
    expect(cleanTitle('Microlink | Web scraping API for AI agents')).toBe(
      'Microlink | Web scraping API for AI agents'
    )
  })
})

describe('titleFromPathname', () => {
  test('names a page with no metadata', () => {
    expect(titleFromPathname('/use-cases/link-preview')).toBe('Link preview')
    expect(titleFromPathname('/')).toBe('Home')
  })
})

describe('sectionFor', () => {
  test('splits the docs by product', () => {
    expect(sectionFor('/docs/api/basics/cache')).toBe('API')
    expect(sectionFor('/docs/sdk/methods/extract')).toBe('SDK')
    expect(sectionFor('/docs/guides')).toBe('Guides')
  })

  test('groups the rest of the site by its first segment', () => {
    expect(sectionFor('/features/screenshot')).toBe('Features')
    expect(sectionFor('/blog/some-post')).toBe('Blog')
    expect(sectionFor('/api')).toBe('API overview')
    expect(sectionFor('/ai')).toBe('AI overview')
  })

  test('splits use cases by vertical, industry and customer story', () => {
    expect(sectionFor('/use-cases/website-screenshot/mobile')).toBe(
      'Use cases: Screenshot API'
    )
    expect(sectionFor('/use-cases/website-screenshot')).toBe(
      'Use cases: Screenshot API'
    )
    expect(sectionFor('/use-cases/social-media/instagram-post-scraper')).toBe(
      'Use cases: Social media'
    )
    expect(sectionFor('/use-cases/customers/handinger')).toBe(
      'Customer stories'
    )
    expect(sectionFor('/use-cases/industries/ecommerce')).toBe(
      'Use cases by industry'
    )
    expect(sectionFor('/use-cases')).toBe('Use cases')
    expect(sectionFor('/use-cases/upscale-extracted-images')).toBe('Use cases')
  })

  test('falls back to a single section for standalone pages', () => {
    expect(sectionFor('/pricing')).toBe('Pages')
    expect(sectionFor('/')).toBe('Pages')
  })
})

describe('toMarkdownUrl', () => {
  test('points at the markdown file', () => {
    expect(toMarkdownUrl('/pricing')).toBe('https://microlink.io/pricing.md')
  })

  test('names the home page index', () => {
    expect(toMarkdownUrl('/')).toBe('https://microlink.io/index.md')
  })
})

describe('buildLlmsTxt', () => {
  test('starts with an H1 and a summary', () => {
    expect(content.startsWith('# Microlink\n\n> ')).toBe(true)
  })

  test('points agents at the OpenAPI spec', () => {
    expect(content).toContain(
      '- [OpenAPI](https://microlink.io/openapi.json): Microlink API specification'
    )
  })

  test('points agents at the discovery documents', () => {
    expect(content).toContain(
      '- [API catalog](https://microlink.io/.well-known/api-catalog): RFC 9727 linkset of Microlink APIs'
    )
    expect(content).toContain(
      '- [MCP server](https://registry.modelcontextprotocol.io/v0.1/servers/io.microlink%2Fmcp/versions/latest): Microlink MCP server in the official MCP Registry'
    )
    expect(content).toContain(
      '- [Agent skills](https://microlink.io/.well-known/agent-skills/index.json): Agent skills discovery index'
    )
    expect(content).toContain(
      '- [AI catalog](https://microlink.io/.well-known/ai-catalog.json): Agentic resource discovery manifest'
    )
    expect(content).toContain(
      '- [auth.md](https://microlink.io/auth.md): How agents get and use a Microlink API key'
    )
  })

  test('points agents at the feedback discovery document', () => {
    expect(content).toContain(
      '- [Agent feedback](https://microlink.io/.well-known/agent-feedback.json): How agents report Microlink API problems'
    )
  })

  test('writes one link per page', () => {
    const pageLinks = content
      .split('## Machine-readable')[1]
      .split(/^## /m)
      .slice(1)
      .join('\n')
      .split('\n')
      .filter(line => line.startsWith('- ['))
    expect(pageLinks).toHaveLength(PAGES.length)
  })

  test('links every page to an absolute .md URL', () => {
    const pageLinks = content
      .split('## Machine-readable')[1]
      .split(/^## /m)
      .slice(1)
      .join('\n')
      .split('\n')
      .filter(line => line.startsWith('- ['))
    for (const line of pageLinks) {
      expect(line).toMatch(/^- \[[^\]]+\]\(https:\/\/microlink\.io\/.+\.md\)/)
    }
  })

  test('appends the description when there is one', () => {
    expect(content).toContain(
      '- [Pricing](https://microlink.io/pricing.md): Simple, predictable pricing.'
    )
    expect(content).toContain(
      '- [Microlink | Web scraping API for AI agents](https://microlink.io/index.md)\n'
    )
  })

  test('groups the links under H2 sections', () => {
    expect(content.match(/^## .+$/gm)).toEqual([
      '## Machine-readable',
      '## API',
      '## Blog',
      '## Pages'
    ])
  })

  test('omits a section with no pages', () => {
    expect(content).not.toContain('## SDK')
  })
})

describe('the build', () => {
  const gatsbyNode = fs.readFileSync(
    path.join(process.cwd(), 'gatsby-node.js'),
    'utf8'
  )

  const bodyOf = name =>
    gatsbyNode.slice(gatsbyNode.indexOf(`const ${name} = `)).split('\n}\n')[0]

  test('indexes the same pages it writes markdown for', () => {
    const body = bodyOf('createPageMarkdownFiles')
    expect(body).toContain('markdownPathnames(')
    expect(body).toContain('buildLlmsTxt(')
  })
})
