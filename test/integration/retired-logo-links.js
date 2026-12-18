import fs from 'fs'
import path from 'path'
import { expect, test } from 'vitest'

const SRC = path.resolve(__dirname, '../../src')
const RETIRED_LINK =
  /(?<![.\w-])microlink\.io\/logo(?![\w.-])|['"(`]\/logo(?:['")`#?]|\/)/g

const retiredLinks = source => source.match(RETIRED_LINK) ?? []

test('matches links to the retired page, not assets or other paths', () => {
  const retired = [
    "href='/logo'",
    '[logo API](/logo)',
    "href: '/logo/go'",
    "url: 'https://microlink.io/logo'"
  ]
  const kept = [
    "url: '/logo.png'",
    'https://cdn.microlink.io/logo/logo.svg',
    "href='/docs/api/parameters/brand/logo'",
    '/docs/sdk/methods/logo/'
  ]

  expect(retired.filter(line => retiredLinks(line).length === 0)).toEqual([])
  expect(kept.filter(line => retiredLinks(line).length > 0)).toEqual([])
})

test('nothing in src links to the retired logo page', () => {
  const offenders = fs
    .readdirSync(SRC, { recursive: true, withFileTypes: true })
    .filter(entry => entry.isFile())
    .map(entry => path.join(entry.parentPath, entry.name))
    .filter(file => retiredLinks(fs.readFileSync(file, 'utf8')).length > 0)
    .map(file => path.relative(SRC, file))

  expect(offenders).toEqual([])
})
