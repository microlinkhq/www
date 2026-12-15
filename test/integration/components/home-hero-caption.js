import { readFileSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, test } from 'vitest'

const read = file => readFileSync(path.join(process.cwd(), file), 'utf8')

const heroSource = read('src/components/pages/home/hero/index.js')
const [, captionSource] = heroSource.match(
  /<Caption[^>]*>([\s\S]*?)<\/Caption>/
)
const caption = captionSource
  .replace(/\{' '\}|<LineBreak[^>]*\/>/g, ' ')
  .replace(/\s+/g, ' ')
  .trim()

const siteConfig = read('gatsby-config.js')
const siteDescription = siteConfig.slice(
  siteConfig.indexOf('description:'),
  siteConfig.indexOf('siteUrl:')
)

const OUTPUT_FORMATS = ['HTML', 'markdown', 'screenshots', 'PDFs']

describe('home hero caption', () => {
  test('leads with the web scraping API keyword the page title targets', () => {
    expect(caption).toMatch(/^The web scraping API built for AI agents\. /)
  })

  test.each(OUTPUT_FORMATS)(
    'names %s, the same output the meta description promises',
    format => {
      expect(caption).toContain(format)
      expect(siteDescription).toContain(format)
    }
  )

  test('does not fall back to a vague "data your agent can use"', () => {
    expect(caption).not.toContain('data your agent can use')
  })

  test('does not list JSON, the transport every format already comes back in', () => {
    expect(caption).not.toContain('JSON')
    expect(siteDescription).not.toContain('JSON')
  })
})
