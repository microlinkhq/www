import { readFileSync } from 'node:fs'
import { describe, expect, test } from 'vitest'

const template = readFileSync(
  new URL('../../../src/templates/page.js', import.meta.url)
).toString()

const [blogTitle] = template.match(/<H1[\s\S]*?<\/H1>/)
const [blogSubtitle] = template.match(/<H2[\s\S]*?<\/H2>/)

describe('blog post title', () => {
  test('uses the full header width instead of the narrower body width', () => {
    expect(template).toMatch(/as='header'[\s\S]*?maxWidth: layout\.normal/)
    expect(blogTitle).toContain('maxWidth: layout.normal')
  })

  test('balances the lines of a title or subtitle that wraps', () => {
    expect(blogTitle).toContain("textWrap: 'balance'")
    expect(blogSubtitle).toContain("textWrap: 'balance'")
  })
})
