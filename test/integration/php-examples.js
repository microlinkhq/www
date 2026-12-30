import { globSync, readFileSync } from 'node:fs'
import { describe, expect, test } from 'vitest'

const CURL_REQUEST = /\bcurl_exec\s*\(/i
const DEPRECATED_CALL = /\bcurl_close\s*\(/i

const filesWithPhp = globSync('src/**/*.{js,md,mdx}').filter(file => {
  const source = readFileSync(file, 'utf8')
  return CURL_REQUEST.test(source) || DEPRECATED_CALL.test(source)
})

describe('PHP examples', () => {
  test('are found', () => {
    expect(filesWithPhp).toEqual(
      expect.arrayContaining([
        'src/helpers/mql-code.js',
        'src/components/pages/pdf/lang/config/php.js',
        'src/components/pages/screenshot/lang/config/php.js'
      ])
    )
  })

  test.each(filesWithPhp)(
    '%s does not call curl_close, which PHP 8.5 reports as deprecated',
    file => {
      expect(readFileSync(file, 'utf8')).not.toMatch(DEPRECATED_CALL)
    }
  )
})
