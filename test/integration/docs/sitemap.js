import { createRequire } from 'node:module'
import { describe, expect, test, vi } from 'vitest'

import { mqlCode } from '../../../src/helpers/mql-code'
import { codeFences, read } from '../../utils/mql-examples'
import { PARAMETER_PAGE, parameterExamples } from '../../utils/sitemap-docs'

const createClient = createRequire(import.meta.url)('microlink.io')

const AsyncFunction = (async () => {}).constructor

const LANGUAGES = Object.keys(
  mqlCode('https://microlink.io', { sitemap: true })
)

const OPTIONS = ['include', 'exclude', 'subdomains', 'limit', 'cursor']

const parameterPage = read(PARAMETER_PAGE)

const methodPage = read('src/content/docs/sdk/methods/sitemap.md')

const firstSentence = parameterPage
  .split('\n')
  .find(line => line.startsWith('It lists'))

const answerOf = page =>
  JSON.parse(
    codeFences(page).find(code => code.includes('"status": "success"'))
  ).data.sitemap

const answer = answerOf(parameterPage)

const afterOf = cursor => JSON.parse(Buffer.from(cursor, 'base64url')).after

const loopExample = codeFences(methodPage).find(code =>
  code.includes('for await (')
)

const replyWith = sitemap =>
  new Response(JSON.stringify({ status: 'success', data: { sitemap } }), {
    headers: { 'content-type': 'application/json' }
  })

const warningsOfLoop = async sources => {
  const parts = sources.map((source, index) => ({
    source,
    pages: [{ url: `https://microlink.io/${index}`, lastmod: null }],
    total: sources.length,
    errors: [],
    ...(index < sources.length - 1 && { cursor: `${index}` })
  }))
  const warn = vi.fn()
  vi.stubGlobal('fetch', async () => replyWith(parts.shift()))
  try {
    await new AsyncFunction('microlink', 'console', loopExample)(
      createClient(),
      { log: () => {}, warn }
    )
  } finally {
    vi.unstubAllGlobals()
  }
  return warn.mock.calls.map(([message]) => message)
}

describe('the sitemap method page', () => {
  test('explains every field of the answer, except the cursor it follows', () => {
    const fields = Array.from(
      methodPage
        .split('\n## The result\n')[1]
        .split('\n## ')[0]
        .matchAll(/^- `(\w+)` /gm),
      ([, name]) => name
    )
    const { cursor, ...result } = answer
    expect(fields.toSorted()).toEqual(Object.keys(result).toSorted())
  })

  test.each([
    { sources: ['links'], warns: true },
    { sources: ['sitemap'], warns: false },
    { sources: [undefined], warns: false },
    { sources: ['sitemap', 'links'], warns: true },
    { sources: ['links', 'sitemap'], warns: true }
  ])(
    'the loop warns of missing pages for answers from $sources: $warns',
    async ({ sources, warns }) => {
      expect(await warningsOfLoop(sources)).toEqual(
        warns
          ? ['A request read no sitemap, so the site may have more pages']
          : []
      )
    }
  )
})

describe('the sitemap parameter page', () => {
  test('opens with sites that have no sitemap file, and says map once', () => {
    expect(firstSentence).toContain('even when the site has no sitemap file')
    expect(parameterPage.match(/\bmap\b/gi)).toHaveLength(1)
    expect(firstSentence).toMatch(/\bmap\b/)
  })

  test('has a section for each option', () => {
    const sections = parameterPage
      .split('\n## Options\n')[1]
      .split('\n## ')[0]
      .matchAll(/^### (\w+)$/gm)
    expect(Array.from(sections, ([, name]) => name)).toEqual(OPTIONS)
  })

  test.each(LANGUAGES)('%s sends every option of each example', language => {
    expect(parameterExamples()).not.toHaveLength(0)
    for (const { url, sitemap } of parameterExamples()) {
      const snippet = decodeURIComponent(mqlCode(url, { sitemap })[language])
      for (const [name, value] of Object.entries(sitemap)) {
        const isBareFlag = language === 'CLI' && value === true
        const values = isBareFlag ? [] : [value].flat().map(String)
        for (const text of [name, ...values]) {
          expect(snippet).toContain(text)
        }
      }
    }
  })

  test('every error it shows has a code from its table', () => {
    const table = Array.from(
      parameterPage.matchAll(/^\| `(E\w+)` \|/gm),
      ([, code]) => code
    )
    const shown = Array.from(
      parameterPage.matchAll(/"code": "(E\w+)"/g),
      ([, code]) => code
    )
    expect(shown).not.toHaveLength(0)
    expect(table).toEqual(expect.arrayContaining(shown))
    expect(table.filter(code => code.endsWith('TIMEOUT'))).toHaveLength(4)
  })

  test('the requests written by hand send only options that exist', () => {
    const byHand = codeFences(parameterPage).filter(code =>
      code.includes('https://api.microlink.io')
    )
    const sent = byHand.flatMap(code =>
      Array.from(code.matchAll(/sitemap\.(\w+)[="]/g), ([, name]) => name)
    )
    expect(byHand).toHaveLength(2)
    expect(new Set(sent)).toEqual(
      new Set(['include', 'exclude', 'limit', 'cursor'])
    )
    expect(OPTIONS).toEqual(expect.arrayContaining(sent))
  })

  test('the answer it shows is one the parameter can give', () => {
    const urls = answer.pages.map(({ url }) => url)
    expect(urls).toEqual(urls.toSorted())
    expect(answer.total).toBeGreaterThan(urls.length)
    expect(afterOf(answer.cursor)).toBe(urls.at(-1))
  })

  test('explains every field of the answer it shows', () => {
    const fields = Array.from(
      parameterPage
        .split('\n## The response\n')[1]
        .split('\n### ')[0]
        .matchAll(/^- `(\w+)`: /gm),
      ([, name]) => name
    )
    expect(fields).toEqual(Object.keys(answer))
  })

  test('the blog answer has the same fields', () => {
    const blogAnswer = answerOf(read('src/content/blog/introducing-sitemap.md'))
    expect(Object.keys(blogAnswer)).toEqual(Object.keys(answer))
  })

  test('asks for the next pages with the cursor and filters of that answer', () => {
    const [first] = parameterExamples()
    const next = parameterExamples().find(({ sitemap }) => sitemap.cursor)
    expect(next).toEqual({
      ...first,
      sitemap: { ...first.sitemap, cursor: answer.cursor }
    })
  })
})
