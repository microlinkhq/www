import fs from 'node:fs'
import { describe, expect, test } from 'vitest'

const CONFIG = JSON.parse(fs.readFileSync('doctor.config.json', 'utf8'))

const suppressedPaths = () =>
  CONFIG.ignore.overrides.flatMap(override => override.files)

const matchesNothing = pattern => fs.globSync(pattern).length === 0

describe('react-doctor suppressions', () => {
  test('every suppressed path still matches a file in the repository', () => {
    expect(suppressedPaths().filter(matchesNothing)).toEqual([])
  })

  test('the check reads every override and flags a path that is gone', () => {
    expect(suppressedPaths().length).toBeGreaterThan(0)
    expect(matchesNothing('src/components/removed-module.js')).toBe(true)
    expect(matchesNothing('src/pages/features/*.js')).toBe(false)
  })
})
