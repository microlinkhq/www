import { existsSync } from 'node:fs'
import path from 'node:path'
import { expect, test } from 'vitest'

import { LISTINGS } from '../../../../../src/components/pages/featured/listings'

const STATIC_DIR = path.join(process.cwd(), 'static')

test.each(LISTINGS.map(listing => [listing.name, listing.logo]))(
  '%s logo is served from static',
  (name, logo) => {
    expect(logo).toMatch(/^\/images\/featured\/[a-z0-9-]+\.(png|svg)$/)
    expect(existsSync(path.join(STATIC_DIR, logo))).toBe(true)
  }
)
