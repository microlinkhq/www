import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, test } from 'vitest'
import { productFromPath } from '../../../../src/helpers/dashboard-url'

const read = file => fs.readFileSync(path.join(process.cwd(), file), 'utf8')

const HERO = 'src/components/patterns/ContactExtractor/hero'

describe.each(['/tools/email-extractor', '/tools/phone-number-extractor'])(
  '%s',
  toolPath => {
    test.each([
      'src/components/patterns/Tools/toolCatalog.js',
      'src/components/patterns/Toolbar/ToolbarLinks.js',
      'src/components/patterns/Footer/Footer.js',
      'src/components/pages/scraping/playground.js'
    ])('is linked from %s', file => {
      expect(read(file)).toContain(`'${toolPath}'`)
    })

    test('sign-ups from it are attributed to extraction', () => {
      expect(productFromPath(toolPath)).toBe('extract')
    })
  }
)

test('the phone library loads only when text is read', () => {
  const reader = read(`${HERO}/use-text-contacts.js`)
  expect(reader).toMatch(/await import\('helpers\/read-contacts'\)/)
  expect(reader).not.toMatch(/from 'helpers\/read-contacts'/)
  expect(read('src/helpers/contacts.js')).not.toMatch(
    /libphonenumber|extract-email-address|read-contacts/
  )
})
