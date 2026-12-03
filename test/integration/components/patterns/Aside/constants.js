import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, test } from 'vitest'

const ROOT = process.cwd()
const DOCS_DIR = path.join(ROOT, 'src/content/docs')
const SIDEBAR = fs.readFileSync(
  path.join(ROOT, 'src/components/patterns/Aside/constants.js'),
  'utf8'
)

const sidebarHrefs = new Set(
  [...SIDEBAR.matchAll(/href: '([^']+)'/g)].map(([, href]) =>
    href.replace(/\/$/, '')
  )
)

const routesUnder = section =>
  fs
    .readdirSync(path.join(DOCS_DIR, section), { recursive: true })
    .filter(file => file.endsWith('.md'))
    .map(file =>
      `/docs/${section}/${file.split(path.sep).join('/')}`
        .replace(/\.md$/, '')
        .replace(/\/index$/, '')
    )
    .sort()

describe('docs sidebar', () => {
  test.each(['api', 'guides', 'sdk', 'cards'])(
    'links every page under %s',
    section => {
      const missing = routesUnder(section).filter(
        route => !sidebarHrefs.has(route)
      )
      expect(missing).toEqual([])
    }
  )
})
