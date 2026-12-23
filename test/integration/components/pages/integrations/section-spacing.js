import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, test } from 'vitest'

const SECTIONS_DIR = path.join(
  process.cwd(),
  'src/components/pages/integrations'
)
const SECTION_FILES = [
  'agent-access',
  'agent-instructions',
  'client-hero',
  'clients',
  'faq',
  'hero',
  'section',
  'tasks'
]
const HAND_TUNED_SECTION_PADDING = /\b(py|pb): (?!SECTION_VERTICAL_SPACING\b)/

const source = name =>
  fs.readFileSync(path.join(SECTIONS_DIR, `${name}.js`), 'utf8')

describe('integrations section spacing', () => {
  test.each(SECTION_FILES)(
    '%s pads its section with SECTION_VERTICAL_SPACING',
    name => {
      expect(source(name)).toContain('SECTION_VERTICAL_SPACING')
      expect(source(name)).not.toMatch(HAND_TUNED_SECTION_PADDING)
    }
  )

  test('every section file is checked', () => {
    const sections = fs
      .readdirSync(SECTIONS_DIR)
      .filter(file =>
        /as='section'|forwardedAs='section'|<Faq/.test(
          fs.readFileSync(path.join(SECTIONS_DIR, file), 'utf8')
        )
      )
      .map(file => file.replace(/\.js$/, ''))
      .sort()
    expect(sections).toEqual(SECTION_FILES)
  })
})
