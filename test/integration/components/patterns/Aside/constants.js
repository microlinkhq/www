import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { describe, expect, test } from 'vitest'

const ROOT = process.cwd()
const DOCS_DIR = path.join(ROOT, 'src/content/docs')
const SIDEBAR = fs.readFileSync(
  path.join(ROOT, 'src/components/patterns/Aside/constants.js'),
  'utf8'
)
const GATSBY_CONFIG = fs.readFileSync(
  path.join(ROOT, 'gatsby-config.js'),
  'utf8'
)

const docExtensions = [
  ...GATSBY_CONFIG.match(
    /gatsby-plugin-mdx[\s\S]*?extensions:\s*\[([^\]]+)\]/
  )[1].matchAll(/'([^']+)'/g)
].map(([, extension]) => extension)

const sidebarHrefs = new Set(
  [...SIDEBAR.matchAll(/href: '([^']+)'/g)].map(([, href]) =>
    href.replace(/\/$/, '')
  )
)

const routesUnder = (section, docsDir = DOCS_DIR) =>
  fs
    .readdirSync(path.join(docsDir, section), { recursive: true })
    .filter(file => docExtensions.some(extension => file.endsWith(extension)))
    .map(file => {
      const extension = docExtensions.find(item => file.endsWith(item))
      return `/docs/${section}/${file.split(path.sep).join('/')}`
        .slice(0, -extension.length)
        .replace(/\/index$/, '')
    })
    .sort()

describe('docs sidebar', () => {
  test.each(['api', 'guides', 'sdk', 'cards'])(
    'links every page under %s',
    section => {
      const routes = routesUnder(section)
      expect(routes.length).toBeGreaterThan(0)
      const missing = routes.filter(route => !sidebarHrefs.has(route))
      expect(missing).toEqual([])
    }
  )

  test('counts every extension gatsby-plugin-mdx publishes', () => {
    const docsDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sidebar-docs-'))
    try {
      fs.mkdirSync(path.join(docsDir, 'guides'))
      for (const extension of docExtensions) {
        fs.writeFileSync(
          path.join(docsDir, 'guides', `note${extension}`),
          '# Note\n'
        )
      }
      expect(routesUnder('guides', docsDir)).toEqual(
        docExtensions.map(() => '/docs/guides/note').sort()
      )
      fs.writeFileSync(path.join(docsDir, 'guides', 'extra.mdx'), '# Extra\n')
      expect(routesUnder('guides', docsDir)).toContain('/docs/guides/extra')
    } finally {
      fs.rmSync(docsDir, { recursive: true })
    }
  })
})
