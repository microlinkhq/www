import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, test } from 'vitest'
import { PLANS } from '../../src/helpers/pro-plans.js'

const DOC = path.resolve('src/content/docs/api/basics/rate-limit.md')
const ROW =
  /^\| \{PLANS\[(\d+)\]\.name\} \| \{PLANS\[\1\]\.reqsPerMonth\} \| \{PLANS\[\1\]\.concurrency\} \|$/gm

const LIMITS_ROW =
  /^\| \{PLANS\[(\d+)\]\.name\} \| \{PLANS\[\1\]\.timeout\} seconds \| \{PLANS\[\1\]\.functionTimeout\} seconds \| \{PLANS\[\1\]\.maxTtlDays\} days \|$/gm

const indexesIn = (file, row) =>
  Array.from(fs.readFileSync(path.resolve(file), 'utf8').matchAll(row), match =>
    Number(match[1])
  )

const EVERY_PLAN = PLANS.map((_, index) => index)

const fieldRow = (field, unit) =>
  new RegExp(
    `^\\| \\{PLANS\\[(\\d+)\\]\\.name\\} \\| \\{PLANS\\[\\1\\]\\.${field}\\} ${unit} \\|$`,
    'gm'
  )

describe('plan limit docs', () => {
  test('rate limit page lists the time and cache limits of every plan', () => {
    expect(indexesIn(DOC, LIMITS_ROW)).toEqual(EVERY_PLAN)
  })

  test.each([
    'api/parameters/ttl.md',
    'api/parameters/staleTtl.md',
    'api/basics/error-codes.md'
  ])('%s shows the maximum ttl table', file => {
    const source = fs.readFileSync(
      path.resolve(`src/content/docs/${file}`),
      'utf8'
    )
    expect(source).toContain(
      "import MaxTtlTable from 'content/fragments/max-ttl-table.md'"
    )
    expect(source).toContain('\n<MaxTtlTable />\n')
  })

  test.each([
    ['../fragments/max-ttl-table.md', 'maxTtlDays', 'days'],
    ['api/parameters/timeout.md', 'timeout', 'seconds'],
    ['api/parameters/function.md', 'functionTimeout', 'seconds']
  ])('%s lists %s for every plan', (file, field, unit) => {
    expect(
      indexesIn(`src/content/docs/${file}`, fieldRow(field, unit))
    ).toEqual(EVERY_PLAN)
  })
})

describe('rate limit docs', () => {
  test('list the concurrency of every plan, in order', () => {
    const rows = Array.from(fs.readFileSync(DOC, 'utf8').matchAll(ROW))
    expect(rows.map(([, index]) => Number(index))).toEqual(
      PLANS.map((_, index) => index)
    )
  })
})
