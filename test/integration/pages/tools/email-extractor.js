import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, test } from 'vitest'
import { productFromPath } from '../../../../src/helpers/dashboard-url'

const read = file => fs.readFileSync(path.join(process.cwd(), file), 'utf8')

const TOOL_PATH = '/tools/email-extractor'

describe('email extractor page', () => {
  test.each([
    'src/components/patterns/Tools/toolCatalog.js',
    'src/components/patterns/Toolbar/ToolbarLinks.js',
    'src/components/patterns/Footer/Footer.js',
    'src/components/pages/scraping/playground.js'
  ])('is linked from %s', file => {
    expect(read(file)).toMatch(
      new RegExp(`['"](https://microlink\\.io)?${TOOL_PATH}['"]`)
    )
  })

  test('sign-ups from it are attributed to extraction', () => {
    expect(productFromPath(TOOL_PATH)).toBe('extract')
  })

  test('loads the phone library only when text is read', () => {
    const state = read(
      'src/components/pages/email-extractor/hero/use-text-contacts.js'
    )
    expect(state).toMatch(/await import\('helpers\/read-contacts'\)/)
    expect(state).not.toMatch(/from 'helpers\/read-contacts'/)
    expect(read('src/helpers/email-extractor.js')).not.toMatch(
      /libphonenumber|extract-email-address|read-contacts/
    )
  })
})
