import { createRequire } from 'node:module'
import { afterEach, expect, test, vi } from 'vitest'

const require = createRequire(import.meta.url)

const loadEnv = () => {
  const file = require.resolve('../../env.js')
  delete require.cache[file]
  return require(file)
}

afterEach(() => vi.unstubAllEnvs())

test('exports only the values the site reads', () => {
  vi.stubEnv('UNRELATED_SETTING', 'value')
  expect(Object.keys(loadEnv()).sort()).toEqual([
    'CANONICAL_URL',
    'CDN_URL',
    'OG_IMAGE_BASE',
    'SITE_URL'
  ])
})

test('CDN_URL follows the environment', () => {
  vi.stubEnv('CDN_URL', 'https://cdn.example.com')
  expect(loadEnv().CDN_URL).toBe('https://cdn.example.com')
})
