import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, test } from 'vitest'

const MIN_TRUST_PAGE_CHARACTERS = 500
const FRONTMATTER = /^---\n[\s\S]*?\n---\n/
const IMPORT_LINE = /^import .*$/gm
const TRUST_PAGES = ['about', 'contact', 'insurance', 'privacy', 'terms']
const WRAPPED_EMAIL = /<Email children='[^']*' \/>/g
const MAILTO_HREF = /mailto:[^'")\s]+/g
const EMAIL_ADDRESS = /[\w.+-]+@[\w-]+\.[\w.]+/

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
    expect(prose).toContain("<Email children='hello@microlink.io' />")
    const visibleText = prose
      .replace(WRAPPED_EMAIL, '')
      .replace(MAILTO_HREF, '')
    expect(visibleText).not.toMatch(EMAIL_ADDRESS)
  })

  test('/contact links the feedback endpoint people and agents use', () => {
    const prose = proseOf(read('src/content/contact.md'))
    expect(prose).toContain('](https://feedback.microlink.io)')
    expect(prose).toContain(
      '](https://feedback.microlink.io/.well-known/agent-feedback.json)'
    )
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
