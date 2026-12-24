import { globSync } from 'node:fs'
import { describe, expect, test } from 'vitest'

import { read } from '../utils/read-source'

const TYPED_FREE_OFFER = /price: '0',\s*priceCurrency: '/
const TYPED_ALTERNATIVE_CURRENCY = /alternativeStructured\(\{[^}]*currency: '/

const sources = globSync('src/**/*.js')

describe('free offers in JSON-LD', () => {
  test.each([
    ['declare their currency', TYPED_FREE_OFFER],
    ['pick their currency per competitor page', TYPED_ALTERNATIVE_CURRENCY]
  ])('no file types its own way to %s', (_, typed) => {
    expect(sources.length).toBeGreaterThan(100)
    expect(sources.filter(file => typed.test(read(file)))).toEqual([])
  })
})
