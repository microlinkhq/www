import { describe, expect, test } from 'vitest'

import {
  DOCS_CONTENT_SELECTOR,
  MAIN_CONTENT_SELECTOR,
  extractMarkdown,
  isNotDeployedYet,
  isMarkdownPage,
  retryStaleNotFound,
  toMarkdownPath,
  prependTitle,
  notFoundLinks,
  notFoundMarkdown
} from '../../../src/helpers/page-markdown.js'

const fetcherOf = responses => {
  const calls = []
  const fetchMarkdown = async selector => {
    calls.push(selector)
    return responses.shift()
  }
  return { calls, fetchMarkdown }
}

describe('isMarkdownPage', () => {
  test('covers the pages people and agents read', () => {
    for (const pathname of [
      '/',
      '/pricing',
      '/screenshot/php',
      '/docs/api/parameters/filename',
      '/blog/some-post',
      '/tools/embed-url'
    ]) {
      expect(isMarkdownPage(pathname), pathname).toBe(true)
    }
  })

  test('drops the embed-url provider pages and the recipes', () => {
    for (const pathname of [
      '/tools/embed-url/miro',
      '/tools/embed-url/icosa-gallery',
      '/recipes',
      '/recipes/take-a-screenshot'
    ]) {
      expect(isMarkdownPage(pathname), pathname).toBe(false)
    }
  })

  test('drops what Gatsby generates for itself', () => {
    expect(isMarkdownPage('/404')).toBe(false)
    expect(isMarkdownPage('/dev-404-page/')).toBe(false)
    expect(isMarkdownPage('/offline-plugin-app-shell-fallback/')).toBe(false)
  })
})

describe('toMarkdownPath', () => {
  test('mirrors the pathname', () => {
    expect(toMarkdownPath('/pricing')).toBe('pricing.md')
    expect(toMarkdownPath('/screenshot/php')).toBe('screenshot/php.md')
  })

  test('names the home page index', () => {
    expect(toMarkdownPath('/')).toBe('index.md')
  })
})

describe('prependTitle', () => {
  test('prepends the title as an h1', () => {
    expect(prependTitle('filename', 'Type: <string>')).toBe(
      '# filename\n\nType: <string>'
    )
  })

  test.each([
    ['a heading', '# Payment details\n\nBody', '## Payment details\n\nBody'],
    ['an empty heading', '#\n\n###', '##\n\n###'],
    [
      'a heading after a code block',
      '```bash\n# comment\n```\n\n# Title',
      '```bash\n# comment\n```\n\n## Title'
    ],
    [
      'a heading between code blocks',
      '```\none\n```\n\n# Title\n\n```\ntwo\n```',
      '```\none\n```\n\n## Title\n\n```\ntwo\n```'
    ],
    [
      'a heading after inline code',
      '```code``` text\n\n# Title\n\n```\ncode\n```',
      '```code``` text\n\n## Title\n\n```\ncode\n```'
    ],
    [
      'a heading after backticks that end a line',
      'text ```\n# Title\n```',
      'text ```\n## Title\n```'
    ],
    [
      'a heading between double backticks',
      '``\n# Title\n``',
      '``\n## Title\n``'
    ]
  ])('keeps the title as the only h1 over %s', (_, markdown, expected) => {
    expect(prependTitle('Payment', markdown)).toBe(`# Payment\n\n${expected}`)
  })

  test.each([
    ['a subheading', '## Usage'],
    ['a hashtag', '#microlink'],
    ['a comment in a code block', '```bash\n# comment\n```'],
    ['a comment after a fence with a language', '```\n```bash\n# comment\n```'],
    [
      'a comment after backticks that end a line',
      '```\necho ```\n# comment\n```'
    ],
    [
      'a comment in an indented code block',
      '- Run:\n\n  ```\n# comment\n  ```'
    ],
    [
      'a comment after a nested fence',
      '````markdown\n```bash\nnpm install\n```\n# comment\n````'
    ],
    [
      'a comment closed by a longer fence',
      '```\n# one\n````\n\n```\n# two\n```'
    ]
  ])('leaves %s as it is', (_, markdown) => {
    expect(prependTitle('Usage', markdown)).toBe(`# Usage\n\n${markdown}`)
  })

  test('leaves a titleless page untouched', () => {
    expect(prependTitle(undefined, 'Type: <string>')).toBe('Type: <string>')
  })
})

describe('notFoundMarkdown', () => {
  test('is a short recovery page, not the HTML app shell', () => {
    expect(notFoundMarkdown.startsWith('# Page not found\n')).toBe(true)
    expect(notFoundMarkdown).not.toContain('<!DOCTYPE')
    expect(notFoundMarkdown).toContain('https://microlink.io/llms.txt')
    expect(notFoundMarkdown).toContain('https://microlink.io/openapi.json')
    expect(notFoundMarkdown).toContain('https://microlink.io/sitemap.xml')
    expect(notFoundMarkdown).toContain('https://microlink.io/docs')
  })

  test('lists every recovery link the HTML 404 page uses', () => {
    expect(notFoundLinks.map(({ href }) => href)).toEqual([
      '/',
      '/docs',
      '/llms.txt',
      '/openapi.json',
      '/sitemap.xml'
    ])
  })
})

describe('isNotDeployedYet', () => {
  test('is only the 404 production returns before a page ships', () => {
    expect(isNotDeployedYet(404)).toBe(true)
    expect(isNotDeployedYet(200)).toBe(false)
    expect(isNotDeployedYet(undefined)).toBe(false)
  })
})

describe('retryStaleNotFound', () => {
  test('keeps a live response', async () => {
    const calls = []
    const fetchOnce = force => {
      calls.push(force)
      return { markdown: 'article', statusCode: 200 }
    }

    expect(await retryStaleNotFound(fetchOnce)).toEqual({
      markdown: 'article',
      statusCode: 200
    })
    expect(calls).toEqual([false])
  })

  test('busts a cached 404 and returns the fresh page', async () => {
    const calls = []
    const fetchOnce = force => {
      calls.push(force)
      return force
        ? { markdown: 'article', statusCode: 200 }
        : { markdown: null, statusCode: 404 }
    }

    expect(await retryStaleNotFound(fetchOnce)).toEqual({
      markdown: 'article',
      statusCode: 200
    })
    expect(calls).toEqual([false, true])
  })

  test('keeps a real 404 after force', async () => {
    const fetchOnce = () => ({ markdown: null, statusCode: 404 })

    expect(await retryStaleNotFound(fetchOnce)).toEqual({
      markdown: null,
      statusCode: 404
    })
  })
})

describe('extractMarkdown', () => {
  test('takes the article out of a docs page', async () => {
    const { calls, fetchMarkdown } = fetcherOf([{ markdown: 'article' }])

    expect(await extractMarkdown(fetchMarkdown, '/docs/api/x')).toEqual({
      markdown: 'article',
      selector: DOCS_CONTENT_SELECTOR
    })
    expect(calls).toEqual([DOCS_CONTENT_SELECTOR])
  })

  test('takes the main landmark out of every other page', async () => {
    const { calls, fetchMarkdown } = fetcherOf([{ markdown: 'landing' }])

    expect(await extractMarkdown(fetchMarkdown, '/pricing')).toEqual({
      markdown: 'landing',
      selector: MAIN_CONTENT_SELECTOR
    })
    expect(calls).toEqual([MAIN_CONTENT_SELECTOR])
  })

  test('walks down to the whole page when no marker is deployed yet', async () => {
    const { calls, fetchMarkdown } = fetcherOf([
      { markdown: '' },
      { markdown: '' },
      { markdown: 'nav + article' }
    ])

    expect(await extractMarkdown(fetchMarkdown, '/docs/api/x')).toEqual({
      markdown: 'nav + article',
      selector: null
    })
    expect(calls).toEqual([
      DOCS_CONTENT_SELECTOR,
      MAIN_CONTENT_SELECTOR,
      undefined
    ])
  })

  test('stops at the first fetch when the page is not deployed yet', async () => {
    const { calls, fetchMarkdown } = fetcherOf([
      { markdown: null, statusCode: 404 },
      { markdown: 'never fetched' },
      { markdown: 'never fetched' }
    ])

    expect(
      await extractMarkdown(fetchMarkdown, '/docs/sdk/methods/pdf')
    ).toEqual({ markdown: null, statusCode: 404, selector: null })
    expect(calls).toEqual([DOCS_CONTENT_SELECTOR])
  })

  test('reports no markdown when nothing returns content', async () => {
    const { fetchMarkdown } = fetcherOf([{ markdown: '' }, { markdown: '' }])

    expect((await extractMarkdown(fetchMarkdown, '/pricing')).markdown).toBe('')
  })
})
