import { globSync } from 'node:fs'
import { expect, test } from 'vitest'

import { read } from '../utils/read-source'

const TYPED_OFFER_CURRENCY = /priceCurrency:\s*['"`]/

const sources = globSync('src/**/*.js')

test('no file types its own currency into a JSON-LD offer', () => {
  expect(sources.length).toBeGreaterThan(100)
  expect(sources.filter(file => TYPED_OFFER_CURRENCY.test(read(file)))).toEqual(
    []
  )
})
