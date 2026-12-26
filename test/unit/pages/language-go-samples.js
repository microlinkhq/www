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

const SAMPLES_READING_THE_API = SAMPLES.filter(({ name }) =>
  /^(?:html|markdown|metadata) /.test(name)
)
const EXITING_BLOCK = String.raw`\{\n(?:\s+[^\n{}]+\n)*?\s+(?:panic\([^\n]*\)|return(?: [^\n]+)?|continue)\n\s+\}`

const REQUEST = /(?:http\.Get|client\.Do)\(/g
const GUARDED_REQUEST = new RegExp(
  String.raw`res, err :?= (?:http\.Get|client\.Do)\([^\n]*\)\n\s+if err != nil ${EXITING_BLOCK}\n(?:\s+defer res\.Body\.Close\(\)\n)?\s+if res\.StatusCode != http\.StatusOK ${EXITING_BLOCK}`,
  'g'
)

const READ = /\.Decode\(&|io\.ReadAll\(/g
const GUARDED_READ = new RegExp(
  String.raw`\w+, err :?= io\.ReadAll\(res\.Body\)[^\n]*\n\s+if err != nil ${EXITING_BLOCK}|err :?= json\.NewDecoder\(res\.Body\)\.Decode\(&\w+\)(?:; err != nil|\n\s+res\.Body\.Close\(\)\n\s+if err != nil) ${EXITING_BLOCK}`,
  'g'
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

  test.each(SAMPLES_READING_THE_API)(
    '$name stops on a failed request or an error status before it reads the response',
    ({ source }) => {
      expect(source.match(GUARDED_REQUEST)).toHaveLength(
        source.match(REQUEST).length
      )
    }
  )

  test.each(SAMPLES_READING_THE_API)(
    '$name stops on a response it cannot read',
    ({ source }) => {
      expect(source.match(GUARDED_READ)).toHaveLength(source.match(READ).length)
    }
  )
})
