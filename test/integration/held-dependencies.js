import { readFileSync } from 'node:fs'
import { describe, expect, test } from 'vitest'
import { parse } from 'yaml'

const HELD_MAJORS = [
  ['react', 18],
  ['react-dom', 18],
  ['remark-gfm', 3],
  ['cssnano-preset-advanced', 9]
]

const SINGLE_MAJOR_RANGE = /^[~^]?(\d+)(?:\.\d+){0,2}$/

const { dependencies } = JSON.parse(readFileSync('package.json', 'utf8'))
const dependabot = parse(readFileSync('.github/dependabot.yml', 'utf8'))
const npmUpdates = dependabot.updates.find(
  update => update['package-ecosystem'] === 'npm'
)

describe.each(HELD_MAJORS)('%s', (name, major) => {
  test(`declares a range that only allows ${major}`, () => {
    const [, declaredMajor] = dependencies[name].match(SINGLE_MAJOR_RANGE) ?? []
    expect(declaredMajor, `${name}: ${dependencies[name]}`).toBe(String(major))
  })

  test('has every later major ignored by version in dependabot', () => {
    expect(npmUpdates.ignore).toContainEqual({
      'dependency-name': name,
      versions: [`>=${major + 1}`]
    })
  })
})
