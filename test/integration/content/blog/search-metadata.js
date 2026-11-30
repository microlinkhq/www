import { readdirSync, readFileSync } from 'node:fs'
import { describe, expect, test } from 'vitest'
import { parse } from 'yaml'

const FIRST_DATE = '2026-01-01'
const MAX_TITLE_LENGTH = 60
const MAX_DESCRIPTION_LENGTH = 160

const BLOG = new URL('../../../../src/content/blog/', import.meta.url)

const posts = readdirSync(BLOG)
  .filter(file => file.endsWith('.md'))
  .map(file => {
    const content = readFileSync(new URL(file, BLOG), 'utf8')
    const [, frontmatter] = content.split(/^---$/m)
    return { file, content, ...parse(frontmatter) }
  })
  .filter(
    ({ date }) => !(/^\d{4}-\d{2}-\d{2}$/.test(date) && date < FIRST_DATE)
  )

test('finds the posts to check', () => {
  expect(posts.length).toBeGreaterThan(0)
})

describe.each(posts)('$file', ({ content, description, metaTitle }) => {
  test('has a description Google can show whole', () => {
    expect(description).toBeTruthy()
    expect(description.length).toBeLessThanOrEqual(MAX_DESCRIPTION_LENGTH)
  })

  test.runIf(metaTitle)('has a search title Google can show whole', () => {
    expect(metaTitle.length).toBeLessThanOrEqual(MAX_TITLE_LENGTH)
  })

  test('describes every Markdown image', () => {
    expect(content).not.toMatch(/!\[\s*\]\(/)
  })

  test('describes both sides of every image comparison', () => {
    const sides = content.matchAll(/(?:before|after)=\{\{(.*?)\}\}/gs)
    for (const [, side] of sides) { expect(side).toMatch(/alt: (?:'[^']+'|"[^"]+")/) }
  })
})
