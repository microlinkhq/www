import { describe, expect, test } from 'vitest'

import {
  loadSearchIndex,
  searchMarkdown,
  serializeSearchIndex
} from '../../../src/helpers/site-search.js'

const PAGES = [
  {
    pathname: '/docs/api/parameters/adblock',
    title: 'Microlink API: adblock',
    description: 'Block ads and trackers.',
    markdown:
      '# adblock\n\nTurned on by default.\n\n## Cookie banners\n\nIt dismisses the [cookie banners](https://example.com/cookies) it recognizes.\n\n```bash\nmicrolink https://example.com --secretflag\n```\n'
  },
  {
    pathname: '/',
    title: 'Home',
    markdown: '# Home\n\nTurn any URL into a screenshot.\n'
  },
  {
    pathname: '/pricing',
    title: 'Pricing',
    description: 'Plans for every volume.',
    markdown: `# Pricing\n\n${'Plans and quotas. '.repeat(100)}\n`
  },
  {
    pathname: '/blog/plans',
    title: 'Our year',
    markdown: '# Our year\n\nWe changed pricing once.\n'
  }
]

const index = loadSearchIndex(serializeSearchIndex(PAGES))
const search = query => searchMarkdown(index, query)

const urls = markdown =>
  [...markdown.matchAll(/^## \[.*\]\((.+)\)$/gm)].map(([, url]) => url)

describe('searchMarkdown', () => {
  test('links the markdown of the matching page with its best section', () => {
    expect(search('cookie banners')).toBe(
      '# Search results\n\n## [Microlink API: adblock](https://microlink.io/docs/api/parameters/adblock.md)\n\nBlock ads and trackers.\n\n**Cookie banners**\n\nIt dismisses the cookie banners it recognizes.\n'
    )
  })

  test('links the homepage as index.md', () => {
    expect(urls(search('screenshot'))).toEqual([
      'https://microlink.io/index.md'
    ])
  })

  test('ranks a title match over a mention in the text', () => {
    expect(urls(search('pricing'))).toEqual([
      'https://microlink.io/pricing.md',
      'https://microlink.io/blog/plans.md'
    ])
  })

  test('answers a question by its keywords, ignoring filler words', () => {
    expect(urls(search('how do I do this with the cookies?'))).toEqual([
      'https://microlink.io/docs/api/parameters/adblock.md'
    ])
  })

  test('finds a page by a heading that only holds code or other headings', () => {
    const page = {
      pathname: '/docs/install',
      title: 'Setup',
      markdown:
        '# Setup\n\nIntro.\n\n## Homebrew\n\n```bash\nbrew install x\n```\n\n## Platforms\n\n### Linux\n\nUse apt.\n'
    }
    const setup = loadSearchIndex(serializeSearchIndex([page]))
    for (const heading of ['Homebrew', 'Platforms']) {
      expect(searchMarkdown(setup, heading.toLowerCase())).toBe(
        `# Search results\n\n## [Setup](https://microlink.io/docs/install.md)\n\n**${heading}**\n`
      )
    }
  })

  test('prefers a section with text over a heading alone', () => {
    const page = {
      pathname: '/docs/install',
      title: 'Setup',
      markdown: '# Setup\n\n## Linux\n\n### Packages\n\nOn Linux, use apt.\n'
    }
    const setup = loadSearchIndex(serializeSearchIndex([page]))
    expect(searchMarkdown(setup, 'linux')).toContain(
      '**Packages**\n\nOn Linux, use apt.'
    )
  })

  test('tolerates a typo', () => {
    expect(urls(search('screenshto'))).toEqual([
      'https://microlink.io/index.md'
    ])
  })

  test('does not match code examples', () => {
    expect(urls(search('secretflag'))).toEqual([])
  })

  test('cuts a long excerpt at a word', () => {
    const excerpt = search('quotas').split('\n\n').at(-1).trim()
    expect(excerpt.length).toBeLessThanOrEqual(501)
    expect(excerpt).toMatch(/(Plans|and|quotas\.)…$/)
  })

  test('returns ten results at most', () => {
    const pages = Array.from({ length: 12 }, (_, position) => ({
      pathname: `/page-${position}`,
      title: `Page ${position}`,
      markdown: '# Page\n\nwidget\n'
    }))
    const many = loadSearchIndex(serializeSearchIndex(pages))
    expect(urls(searchMarkdown(many, 'widget'))).toHaveLength(10)
  })

  test('says so when nothing matches, without repeating the query', () => {
    const body = search('zzzzqqqq')
    expect(body).toMatch(/^# Search results\n\nNo page matches this query\./)
    expect(body).not.toContain('zzzzqqqq')
  })
})
