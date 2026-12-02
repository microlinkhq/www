import { existsSync, readdirSync } from 'node:fs'
import path from 'node:path'
import { expect, test } from 'vitest'

import { LISTINGS } from '../../../../../src/components/pages/featured/listings'

const STATIC_DIR = path.join(process.cwd(), 'static')
const LOGO_DIR = path.join(STATIC_DIR, 'images', 'featured')

test('every featured logo belongs to a listing', () => {
  const used = new Set(LISTINGS.map(({ logo }) => path.basename(logo)))
  const orphans = readdirSync(LOGO_DIR).filter(file => !used.has(file))
  expect(orphans).toEqual([])
})

test.each(LISTINGS.map(listing => [listing.name, listing.logo]))(
  '%s logo is served from static',
  (name, logo) => {
    expect(logo).toMatch(/^\/images\/featured\/[a-z0-9-]+\.(png|svg)$/)
    expect(existsSync(path.join(STATIC_DIR, logo))).toBe(true)
  }
)
