import React from 'react'
import { describe, expect, test } from 'vitest'

import {
  SitemapOutput,
  displayPath,
  formatLastmod,
  hasSitemapEntries,
  sitemapRows,
  sitemapSummary
} from '../../../../../src/components/pages/home/sitemap-output'
import { renderMarkup } from '../../../../utils/render-markup'

const urlsOf = count =>
  Array.from({ length: count }, (_, n) => ({
    loc: `https://nodejs.org/en/page-${n}`,
    lastmod: '2026-12-10T13:17:46.978Z'
  }))

describe('sitemap output', () => {
  test('summarizes URLs and nested sitemaps', () => {
    expect(sitemapSummary({ urls: urlsOf(1690), sitemaps: null })).toBe(
      '1,690 URLs'
    )
    expect(sitemapSummary({ urls: urlsOf(1) })).toBe('1 URL')
    expect(sitemapSummary({ urls: null, sitemaps: ['a', 'b'] })).toBe(
      'index of 2 sitemaps'
    )
  })

  test('the API answers null for a rule with no match, and that reads as empty', () => {
    expect(hasSitemapEntries({ urls: null, sitemaps: null })).toBe(false)
    expect(hasSitemapEntries(undefined)).toBe(false)
    expect(hasSitemapEntries({ urls: [{ loc: null }] })).toBe(false)
  })

  test('dates read in UTC so every visitor sees the same day', () => {
    expect(formatLastmod('2026-12-10T23:59:00.000Z')).toBe('Dec 10, 2026')
    expect(formatLastmod('not a date')).toBeNull()
    expect(formatLastmod(null)).toBeNull()
  })

  test('rows show the path, and keep the full URL for the link', () => {
    expect(displayPath('https://nodejs.org/en/blog?page=2')).toBe(
      '/en/blog?page=2'
    )
    expect(displayPath('relative/path')).toBe('relative/path')
  })

  test('lists the first fifty rows and counts the rest', () => {
    const { shown, hidden } = sitemapRows({ urls: urlsOf(1690) })
    expect(shown).toHaveLength(50)
    expect(hidden).toBe(1640)
    const html = renderMarkup(<SitemapOutput data={{ urls: urlsOf(1690) }} />)
    expect(html).toContain('1,690 URLs')
    expect(html).toContain('href="https://nodejs.org/en/page-0"')
    expect(html).toContain('>/en/page-0<')
    expect(html).toContain('Dec 10, 2026')
    expect(html).toContain('+1,640 more entries in the JSON tab')
    expect(html).not.toContain('page-50"')
  })

  test('a location that is not an http link is text', () => {
    const html = renderMarkup(
      <SitemapOutput data={{ urls: [{ loc: 'javascript:alert(1)' }] }} />
    )
    expect(html).not.toContain('<a')
    expect(html).not.toContain('href="javascript:')
  })

  test('a sitemap index lists its nested sitemaps as links', () => {
    const html = renderMarkup(
      <SitemapOutput
        data={{ urls: null, sitemaps: ['https://a.com/s1.xml'] }}
      />
    )
    expect(html).toContain('index of 1 sitemap')
    expect(html).toContain('href="https://a.com/s1.xml"')
    expect(html).not.toContain('more URL')
  })

  test('hidden sitemap rows are entries, not URLs', () => {
    const sitemaps = Array.from(
      { length: 51 },
      (_, index) => `https://a.com/s${index}.xml`
    )
    const html = renderMarkup(<SitemapOutput data={{ urls: [], sitemaps }} />)
    expect(html).toContain('+1 more entry in the JSON tab')
    expect(html).not.toContain('more URL')
  })
})
