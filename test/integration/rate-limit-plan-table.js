import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, test } from 'vitest'
import { PLANS } from '../../src/helpers/pro-plans.js'

const DOC = path.resolve('src/content/docs/api/basics/rate-limit.md')
const ROW =
  /^\| \{PLANS\[(\d+)\]\.name\} \| \{PLANS\[\1\]\.reqsPerMonth\} \| \{PLANS\[\1\]\.concurrency\} \|$/gm

describe('rate limit docs', () => {
  test('list the concurrency of every plan, in order', () => {
    const rows = Array.from(fs.readFileSync(DOC, 'utf8').matchAll(ROW))
    expect(rows.map(([, index]) => Number(index))).toEqual(
      PLANS.map((_, index) => index)
    )
  })
})
