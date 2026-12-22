import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, test } from 'vitest'

const SRC = path.join(process.cwd(), 'src')

const PRO_ONLY_FACTS_STATED_FOR_EVERY_PAID_PLAN = [
  /paid plans start at/i,
  /\[paid plan\]\(\/pricing\) from \$/i,
  /whichever tier/i,
  /every self-serve (?:plan|tier|<Link[^>]*>tier)/i,
  /every paid plan prices/i,
  /per 1,000 requests on every (?:tier|plan)/i,
  /price per 1,000 does not move with the plan/i
]

const flagged = text =>
  PRO_ONLY_FACTS_STATED_FOR_EVERY_PAID_PLAN.some(pattern => pattern.test(text))

const sourcesOf = dir =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) return sourcesOf(full)
    return /\.(jsx?|md)$/.test(entry.name) ? [full] : []
  })

describe('entry plan claims', () => {
  test('the guard reads each claim it was written for', () => {
    expect(
      [
        'and paid plans start at 46,000 a month',
        'on a [paid plan](/pricing) from $49 per month',
        'whichever tier you pick',
        'Every self-serve tier works out',
        "Every self-serve <Link href='/pricing'>tier</Link> works out",
        '$1.07 on every self-serve plan',
        'every paid plan prices Search the same',
        'One price per 1,000 requests on every tier',
        'and the price per 1,000 does not move with the plan'
      ].filter(text => !flagged(text))
    ).toEqual([])
    expect(flagged('Pro plans start at 46,000 a month')).toBe(false)
  })

  test('no copy states a Pro price or volume for every paid plan', () => {
    expect(
      sourcesOf(SRC).filter(file => flagged(fs.readFileSync(file, 'utf8')))
    ).toEqual([])
  })
})
