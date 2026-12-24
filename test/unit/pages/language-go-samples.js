import { describe, expect, test, vi } from 'vitest'

vi.mock('components/patterns/OpenSource', () => ({
  default: () => null,
  getRepoStars: () => 0
}))

const CONFIGS = import.meta.glob(
  '../../../src/components/pages/*/lang/config/go.js',
  { eager: true, import: 'default' }
)

const RAW_STRING = /`[^`]*`/g
const CLOSED_STRING = /"(?:[^"\\\n]|\\.)*"/g
const DISCARDED_REQUEST_ERROR = /, _ :?= (?:http|client|\w+\.Client)\.\w+\(/

const SAMPLES = Object.entries(CONFIGS).flatMap(([file, config]) =>
  [...config.quickstart.steps, ...config.framework.examples]
    .filter(({ code }) => code.language === 'go')
    .map(({ code }) => ({
      name: `${file.match(/pages\/(\w+)\//)[1]} ${code.title}`,
      source: code.source
    }))
)

const opensAnUnclosedString = source =>
  source.replace(RAW_STRING, '').replace(CLOSED_STRING, '').includes('"')

describe('Go samples', () => {
  test('are found on every product page', () => {
    expect(Object.keys(CONFIGS)).toHaveLength(5)
    expect(new Set(SAMPLES.map(({ name }) => name.split(' ')[0])).size).toBe(5)
  })

  test.each(SAMPLES)('$name closes every string on its line', ({ source }) => {
    expect(opensAnUnclosedString(source)).toBe(false)
  })

  test.each(SAMPLES)(
    '$name checks that the request worked before it reads the response',
    ({ source }) => {
      expect(source).not.toMatch(DISCARDED_REQUEST_ERROR)
    }
  )
})
