import { describe, expect, test } from 'vitest'

import { mqlCode } from '../../../src/helpers/mql-code'
import { codeFences, read } from '../../utils/mql-examples'
import { PARAMETER_PAGE, parameterExamples } from '../../utils/sitemap-docs'

const LANGUAGES = ['cURL', 'JavaScript', 'Python', 'Ruby', 'PHP', 'Golang']

const OPTIONS = ['include', 'exclude', 'subdomains', 'limit', 'cursor']

const parameterPage = read(PARAMETER_PAGE)

const firstSentence = parameterPage
  .split('\n')
  .find(line => line.startsWith('It lists'))

const answer = JSON.parse(
  codeFences(parameterPage).find(code => code.includes('"status": "success"'))
).data.sitemap

const afterOf = cursor => JSON.parse(Buffer.from(cursor, 'base64url')).after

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

  test('shows every example in the six languages', () => {
    expect(parameterExamples()).not.toHaveLength(0)
    for (const { url, ...options } of parameterExamples()) {
      expect(Object.keys(mqlCode(url, options))).toEqual(
        expect.arrayContaining(LANGUAGES)
      )
    }
  })

  test('the answer it shows is one the parameter can give', () => {
    const urls = answer.pages.map(({ url }) => url)
    expect(urls).toEqual(urls.toSorted())
    expect(answer.total).toBeGreaterThan(urls.length)
    expect(afterOf(answer.cursor)).toBe(urls.at(-1))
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
