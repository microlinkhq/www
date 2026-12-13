import React from 'react'
import { describe, expect, test } from 'vitest'

import {
  SearchOutput,
  resultBreadcrumb,
  resultHost,
  webResultIcon,
  webResultLinks
} from '../../../../../src/components/pages/home/search-output'
import { renderMarkup } from '../../../../utils/render-markup'

const RESULT = {
  title: 'The technical SEO checklist',
  url: 'https://www.semrush.com/blog/technical-seo-checklist/',
  description: 'Look for crawling and indexing issues.'
}

describe('web search output', () => {
  test('reads the host and a breadcrumb from the result URL', () => {
    expect(resultHost(RESULT.url)).toBe('semrush.com')
    expect(resultBreadcrumb(RESULT.url)).toBe(
      'semrush.com › blog › technical-seo-checklist'
    )
    expect(resultBreadcrumb('https://a.com/caf%C3%A9')).toBe('a.com › café')
    expect(resultBreadcrumb('https://a.com/100%25')).toBe('a.com › 100%')
    expect(resultBreadcrumb('https://a.com/100%')).toBe('a.com › 100%')
    expect(resultHost('not a url')).toBeNull()
    expect(resultBreadcrumb(undefined)).toBeNull()
  })

  test('resolves the site icon through unavatar, with the token only on microlink.io', () => {
    expect(webResultIcon(RESULT, 'localhost')).toBe(
      'https://unavatar.io/domain/semrush.com?fallback=false'
    )
    expect(webResultIcon(RESULT, 'microlink.io')).toMatch(
      /^https:\/\/unavatar\.io\/domain\/semrush\.com\?fallback=false&token=pk_/
    )
    expect(webResultIcon({ title: 'no url' })).toBeNull()
  })

  test('links open the page and the site', () => {
    expect(webResultLinks(RESULT)).toEqual([
      { label: 'Open page', href: RESULT.url },
      { label: 'semrush.com', href: 'https://www.semrush.com' }
    ])
    expect(webResultLinks({ title: 'x', url: 'nope' })).toEqual([])
  })

  test('each result renders like a Maps place: icon, linked title, rank, description, breadcrumb', () => {
    const html = renderMarkup(<SearchOutput data={{ results: [RESULT] }} />)
    expect(html).toContain(
      'src="https://unavatar.io/domain/semrush.com?fallback=false"'
    )
    expect(html).toMatch(
      /<a[^>]*href="https:\/\/www\.semrush\.com\/blog\/technical-seo-checklist\/"[^>]*>The technical SEO checklist<\/a>/
    )
    ;[
      '#1 · semrush.com',
      RESULT.description,
      '>Open page<',
      'semrush.com › blog'
    ].forEach(text => expect(html).toContain(text))
  })

  test('shows at most five results', () => {
    const results = Array.from({ length: 8 }, (_, n) => ({
      title: `Result ${n}`,
      url: `https://example.com/${n}`
    }))
    const html = renderMarkup(<SearchOutput data={{ results }} />)
    expect(html).toContain('Result 4')
    expect(html).not.toContain('Result 5')
  })

  test('a script URL is not a link', () => {
    const html = renderMarkup(
      <SearchOutput
        data={{ results: [{ title: 'Script', url: 'javascript:alert(1)' }] }}
      />
    )
    expect(html).toContain('Script')
    expect(html).not.toContain('<a')
    expect(html).not.toContain('href="javascript:')
  })

  test('a result without a URL keeps its title and shows an initial', () => {
    const html = renderMarkup(
      <SearchOutput data={{ results: [{ title: 'bare' }] }} />
    )
    expect(html).toContain('bare')
    expect(html).not.toContain('<a')
    expect(html).not.toContain('<img')
    expect(html).toMatch(/aria-hidden="true"[^>]*>B</)
  })
})
