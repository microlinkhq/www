import { globSync, readFileSync } from 'node:fs'
import { describe, expect, test } from 'vitest'

const filesWithPhp = globSync('src/**/*.{js,md,mdx}').filter(file =>
  readFileSync(file, 'utf8').includes('curl_exec(')
)

describe('PHP examples', () => {
  test('are found', () => {
    expect(filesWithPhp).toContain('src/helpers/mql-code.js')
    expect(filesWithPhp.length).toBeGreaterThan(1)
  })

  test.each(filesWithPhp)(
    '%s does not call curl_close, which PHP 8.5 reports as deprecated',
    file => {
      expect(readFileSync(file, 'utf8')).not.toContain('curl_close(')
    }
  )
})
