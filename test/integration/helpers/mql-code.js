import { readFileSync } from 'node:fs'
import { describe, expect, test } from 'vitest'

import { mqlCode } from '../../../src/helpers/mql-code.js'

const CONTENT_METHODS = ['markdown', 'html', 'text']

const OPTION_NAME = /^- (?:\[(\w+)\]|`(\w+)`)/gm

const documentedOptions = method => {
  const page = readFileSync(`src/content/docs/sdk/methods/${method}.md`, 'utf8')
  const options = page.split('## Options')[1].split('\n## ')[0]
  return [...options.matchAll(OPTION_NAME)].map(
    ([, link, code]) => link || code
  )
}

const sdkMethodOf = (method, option) => {
  const { JavaScript } = mqlCode('https://example.com', {
    data: { [method]: { attr: method, [option]: 'a' } },
    meta: false
  })
  return JavaScript.match(/microlink\.(\w+)\(/)[1]
}

describe.each(CONTENT_METHODS)('the %s SDK method', method => {
  test('finds its documented options', () => {
    expect(documentedOptions(method)).toContain('selector')
  })

  test('takes every option its SDK page documents', () => {
    for (const option of documentedOptions(method)) {
      expect([option, sdkMethodOf(method, option)]).toEqual([option, method])
    }
  })

  test('leaves an undocumented option to extract', () => {
    expect(documentedOptions(method)).not.toContain('undocumented')
    expect(sdkMethodOf(method, 'undocumented')).toBe('extract')
  })
})

test('markdown documents options that text does not take', () => {
  const textOptions = documentedOptions('text')
  const markdownOnly = documentedOptions('markdown').filter(
    option => !textOptions.includes(option)
  )
  expect(markdownOnly).toEqual(['exclude', 'toc', 'images', 'links', 'chunk'])
  for (const option of markdownOnly) {
    expect(sdkMethodOf('text', option)).toBe('extract')
  }
})
