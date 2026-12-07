import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, test } from 'vitest'

import { DEFAULT_MARKDOWN_OPTIONS } from '../../../../src/components/pages/markdown/tool/conversion'

const PAGE = path.join(process.cwd(), 'src/pages/tools/url-to-markdown.js')
const SETTINGS_BLOCK = /const MARKDOWN_SETTINGS = \[([\s\S]*?)\n\]/
const SETTING_NAME = /name: '(\w+)'/g
const CHECKBOX_NAME = /<SettingCheckbox\s+name='(\w+)'/g
const OPTION_READ = /options\.(\w+)/g

const captures = (source, pattern) =>
  [...source.matchAll(pattern)].map(([, name]) => name)

const getPageOptionNames = () => {
  const source = fs.readFileSync(PAGE, 'utf8')
  const [, settingsBlock] = source.match(SETTINGS_BLOCK)
  const names = [
    ...captures(settingsBlock, SETTING_NAME),
    ...captures(source, CHECKBOX_NAME),
    ...captures(source, OPTION_READ)
  ].filter(name => name !== 'url')
  return [...new Set(names)].sort()
}

describe('url-to-markdown tool options', () => {
  test('every option the page reads or toggles has a default, and every default has a control', () => {
    expect(getPageOptionNames()).toEqual(
      Object.keys(DEFAULT_MARKDOWN_OPTIONS).sort()
    )
  })
})
