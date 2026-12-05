import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, test } from 'vitest'

const ROOT = process.cwd()
const SLUGS = ['renderkit', 'linkpreview', 'opengraph']
const FAMILY_DIR = 'src/components/pages/link-preview'

const familyFiles = () =>
  fs
    .readdirSync(path.join(ROOT, FAMILY_DIR))
    .filter(file => file.startsWith('alternative'))
    .map(file => `${FAMILY_DIR}/${file}`)

const SOURCES = [
  ...SLUGS.map(slug => `src/components/pages/${slug}/shared.js`),
  ...SLUGS.map(slug => `src/pages/alternative/${slug}.js`),
  ...familyFiles()
].map(file => [file, fs.readFileSync(path.join(ROOT, file), 'utf8')])

const MICROLINK_LITERALS = /\$49\b|46,000|\b1\.07\b|\b25 requests/

describe('link preview alternative sources', () => {
  test('cover the family module and its hero', () => {
    expect(SOURCES.map(([file]) => file)).toEqual(
      expect.arrayContaining([
        `${FAMILY_DIR}/alternative.js`,
        `${FAMILY_DIR}/alternative-hero.js`
      ])
    )
  })

  test.each(SOURCES)('%s has no em dash', (_, source) => {
    expect(source).not.toContain('—')
  })

  test.each(SOURCES)('%s types no Microlink number', (_, source) => {
    expect(source).not.toMatch(MICROLINK_LITERALS)
  })

  test.each(SOURCES)(
    '%s says the free endpoint, never keyless',
    (_, source) => {
      expect(source).not.toMatch(/\bkeyless\b/i)
    }
  )
})
