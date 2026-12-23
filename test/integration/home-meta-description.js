import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'
import { describe, expect, test } from 'vitest'

const require = createRequire(import.meta.url)

const read = file => fs.readFileSync(path.join(process.cwd(), file), 'utf8')

const QUOTED = [
  'src/components/pages/metadata/lang/metadata-demo.js',
  'src/components/pages/html/lang/html-demo.js',
  'src/components/pages/metadata/lang/config/nodejs.js',
  'src/components/pages/metadata/lang/config/php.js',
  'src/components/pages/metadata/lang/config/python.js',
  'src/components/pages/metadata/lang/config/ruby.js'
]

describe('homepage description', () => {
  test('names the outputs the hero names, and not JSON', () => {
    const { siteMetadata } = require(path.join(process.cwd(), 'gatsby-config'))
    for (const format of ['HTML', 'markdown', 'screenshots', 'PDFs']) {
      expect(siteMetadata.description).toContain(format)
    }
    expect(siteMetadata.description).not.toContain('JSON')
  })

  test('the samples quote the site description', () => {
    const { siteMetadata } = require(path.join(process.cwd(), 'gatsby-config'))
    const description = siteMetadata.description
    expect(description.startsWith('The web scraping API for AI agents')).toBe(
      true
    )

    QUOTED.forEach(file => {
      expect(read(file)).toContain(description)
    })
  })
})
