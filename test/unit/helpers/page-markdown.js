import { describe, expect, test } from 'vitest'

import {
  DOCS_CONTENT_SELECTOR,
  MAIN_CONTENT_SELECTOR,
  contentSelectors,
  isMarkdownPage,
  toMarkdownPath,
  notFoundLinks,
  notFoundMarkdown
} from '../../../src/helpers/page-markdown.js'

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

  test('drops the embed-url provider pages', () => {
    for (const pathname of [
      '/tools/embed-url/miro',
      '/tools/embed-url/icosa-gallery'
    ]) {
      expect(isMarkdownPage(pathname), pathname).toBe(false)
    }
  })

  test('drops what Gatsby generates for itself', () => {
    expect(isMarkdownPage('/404')).toBe(false)
    expect(isMarkdownPage('/404.html')).toBe(false)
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

describe('contentSelectors', () => {
  test('prefers the article of a docs page', () => {
    expect(contentSelectors('/docs/api/x')).toEqual([
      DOCS_CONTENT_SELECTOR,
      MAIN_CONTENT_SELECTOR,
      'body'
    ])
  })

  test('prefers the main landmark of every other page', () => {
    expect(contentSelectors('/pricing')).toEqual([
      MAIN_CONTENT_SELECTOR,
      'body'
    ])
  })
})
