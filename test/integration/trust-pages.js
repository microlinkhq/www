import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, test } from 'vitest'

const MIN_TRUST_PAGE_CHARACTERS = 500
const FRONTMATTER = /^---\n[\s\S]*?\n---\n/
const IMPORT_LINE = /^import .*$/gm
const TRUST_PAGES = ['about', 'contact', 'privacy', 'terms']

const read = relpath =>
  fs.readFileSync(path.join(process.cwd(), relpath), 'utf8')

const proseOf = markdown =>
  markdown.replace(FRONTMATTER, '').replace(IMPORT_LINE, '').trim()

describe('trust pages', () => {
  test.each(TRUST_PAGES)('/%s has real content', page => {
    const prose = proseOf(read(`src/content/${page}.md`))
    expect(prose.length).toBeGreaterThan(MIN_TRUST_PAGE_CHARACTERS)
  })

  test('/contact never prints a bare email Cloudflare would rewrite', () => {
    const prose = proseOf(read('src/content/contact.md'))
    const withoutWrapped = prose.replace(/<Email children='[^']*' \/>/g, '')
    expect(withoutWrapped).not.toMatch(/>hello@microlink\.io</)
    expect(withoutWrapped).not.toMatch(/\[hello@microlink\.io\]/)
  })

  test('the homepage head renders the Organization JSON-LD', () => {
    const source = read('src/pages/index.js')
    expect(source).toContain(
      "import { ORGANIZATION_SCHEMA } from 'components/pages/home/organization-schema'"
    )
    expect(source).toMatch(
      /<script type='application\/ld\+json'>\s*\{JSON\.stringify\(ORGANIZATION_SCHEMA\)\}\s*<\/script>/
    )
  })
})
