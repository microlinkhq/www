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

const PROGRAMS = SAMPLES.filter(({ source }) => /^package main$/m.test(source))

const SELECTOR_SCOPED_SAMPLES = SAMPLES_READING_THE_API.filter(({ source }) =>
  /\.selector"/.test(source)
)
const GUARDED_EMPTY_FIELD = new RegExp(
  String.raw`if payload\.Data\.\w+ == "" ${EXITING_BLOCK}`
)

const FILE_WRITE = /os\.WriteFile\(/g
const CHECKED_FILE_WRITE =
  /return os\.WriteFile\(|if err := os\.WriteFile\([^\n]+\); err != nil \{\n\s+(?:panic|log\.Printf)\(/g

const SAMPLES_WRITING_A_FILE = SAMPLES.filter(({ source }) =>
  source.includes('os.WriteFile(')
)

const SAMPLES_SAVING_A_DOWNLOAD = SAMPLES.filter(({ source }) =>
  source.includes('io.Copy(')
)
const GUARDED_DOWNLOAD = new RegExp(
  String.raw`if (\w+)\.StatusCode != http\.StatusOK ${EXITING_BLOCK}[\s\S]*?io\.Copy\(\w+, \1\.Body\)`
)

const opensAnUnclosedString = source =>
  source.replace(RAW_STRING, '').replace(CLOSED_STRING, '').includes('"')

describe('Go samples', () => {
  test('are found on every product page', () => {
    expect(Object.keys(CONFIGS)).toHaveLength(5)
    expect(new Set(SAMPLES.map(({ name }) => name.split(' ')[0])).size).toBe(5)
  })

  test.each(PROGRAMS)('$name declares the main it runs', ({ source }) => {
    expect(source).toMatch(/^func main\(\) \{$/m)
  })

  test.each(SELECTOR_SCOPED_SAMPLES)(
    '$name stops when its selector matches nothing',
    ({ source }) => {
      expect(source).toMatch(GUARDED_EMPTY_FIELD)
    }
  )

  test.each(SAMPLES_WRITING_A_FILE)(
    '$name checks every file it writes',
    ({ source }) => {
      expect(source.match(CHECKED_FILE_WRITE)).toHaveLength(
        source.match(FILE_WRITE).length
      )
    }
  )

  test.each(SAMPLES_SAVING_A_DOWNLOAD)(
    '$name stops on a download that failed before it saves it',
    ({ source }) => {
      expect(source).toMatch(GUARDED_DOWNLOAD)
    }
  )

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
