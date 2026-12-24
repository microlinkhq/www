import { readFileSync } from 'node:fs'
import { expect, test } from 'vitest'

const CSP_HEADER = 'content-security-policy'

const frameSources = () =>
  JSON.parse(readFileSync('vercel.json', 'utf8'))
    .headers.find(({ source }) => source === '/(.*)')
    .headers.find(({ key }) => key === CSP_HEADER)
    .value.match(/frame-src ([^;]*)/)[1]
    .split(' ')

test('the site headers allow every kind of embed frame', () => {
  expect(frameSources()).toEqual(['https:', 'data:'])
})
