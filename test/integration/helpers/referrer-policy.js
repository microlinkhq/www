import fs from 'node:fs'
import path from 'node:path'
import { expect, test } from 'vitest'
import { SITE_REFERRER_POLICY } from '../../../src/helpers/referrer-policy'

const vercel = JSON.parse(
  fs.readFileSync(path.join(process.cwd(), 'vercel.json'), 'utf8')
)

const referrerPolicies = vercel.headers.flatMap(({ headers }) =>
  headers
    .filter(({ key }) => key.toLowerCase() === 'referrer-policy')
    .map(({ value }) => value)
)

test('restores the same policy the site serves in its response headers', () => {
  expect(referrerPolicies).toEqual([SITE_REFERRER_POLICY])
})
