import { describe, expect, test } from 'vitest'

import { mqlCode } from '../../src/helpers/mql-code'
import {
  DOCS,
  SOURCES,
  codeFences,
  firstLine,
  mqlObjects,
  optionKey,
  read
} from '../utils/mql-examples'

const FUNCTION_KEY = optionKey('function')

const KEYLESS_FUNCTION_CLAIMS = [
  /\bwith or without (?:an?|the) (?:free )?(?:API )?key\b/i,
  /\bthe free endpoint and the free API key alike\b/i,
  /\bwithout a key or with the free key\b/i,
  /\bexcept (?:for )?functions\b/i
]

const IMPORTS_REQUEST_CLIENT =
  /from '(?:helpers\/|\.\/|(?:\.\.\/)+(?:src\/)?helpers\/)(?:microlink|api-fetch|session-request)'/

const PASSES_FUNCTION_OPTION = /^\s+function: [A-Za-z_$][\w$]*,?$/m

const GUARDED_PHRASES = [
  [KEYLESS_FUNCTION_CLAIMS[0], 'On the free plan, with or without an API key,'],
  [KEYLESS_FUNCTION_CLAIMS[0], 'with or without the free key'],
  [KEYLESS_FUNCTION_CLAIMS[1], 'the free endpoint and the free API key alike'],
  [KEYLESS_FUNCTION_CLAIMS[2], 'without a key or with the free key'],
  [KEYLESS_FUNCTION_CLAIMS[3], 'still work for everything except functions']
]

const KEY_REQUIREMENT_STATEMENTS = {
  'src/content/docs/api/parameters/function.md':
    'A function needs an [API key](/docs/api/basics/authentication), and the free one works. Without one, the request fails with [EFUNCTION](/docs/api/basics/error-codes#efunction)',
  'src/content/docs/guides/function/index.md':
    'Functions need an [API key](/docs/api/basics/authentication).',
  'src/content/docs/sdk/methods/function.md':
    'It needs a client created with an `apiKey`, and the free one works',
  'src/content/docs/sdk/getting-started/overview.md':
    '[search](/docs/sdk/methods/search) and [function](/docs/sdk/methods/function) are the exceptions: they require an `apiKey`'
}

const keylessSnippetsRunningFunctions = () =>
  DOCS.flatMap(file =>
    codeFences(read(file))
      .filter(
        code =>
          ((/microlink\.function\(/.test(code) &&
            /\bcreateClient\(/.test(code)) ||
            /\bfunction:/.test(code)) &&
          !/\bapiKey\b/.test(code)
      )
      .map(code => `${file} → ${firstLine(code)}`)
  )

const functionRequesters = () =>
  SOURCES.filter(file => {
    const text = read(file)
    return (
      IMPORTS_REQUEST_CLIENT.test(text) && PASSES_FUNCTION_OPTION.test(text)
    )
  })

const keylessFunctionClaims = () =>
  SOURCES.flatMap(file => {
    const text = read(file)
    return KEYLESS_FUNCTION_CLAIMS.flatMap(pattern => {
      const match = text.match(pattern)
      return match ? [`${file} → "${match[0]}"`] : []
    })
  })

describe('a function needs an API key', () => {
  test('every generated snippet reads it from the environment', () => {
    const { CLI, ...snippets } = mqlCode('https://example.com', {
      function: '() => 1'
    })
    for (const [language, snippet] of Object.entries(snippets)) {
      expect([language, snippet]).toEqual([
        language,
        expect.stringContaining('MICROLINK_API_KEY')
      ])
    }
  })

  test('no snippet runs a function without an apiKey', () => {
    expect(keylessSnippetsRunningFunctions()).toEqual([])
  })

  test.each(Object.entries(KEY_REQUIREMENT_STATEMENTS))(
    '%s says a function needs a key',
    (file, statement) => {
      expect(read(file)).toContain(statement)
    }
  )

  test('no copy says a function runs with or without a key', () => {
    expect(keylessFunctionClaims()).toEqual([])
  })

  test('no tool sends a function request, so every tool works without an account', () => {
    expect(functionRequesters()).toEqual([])
  })

  test.each(GUARDED_PHRASES)('%s catches "%s"', (pattern, phrase) => {
    expect(pattern.test(phrase)).toBe(true)
  })

  test('the scanner reads a block past the braces of a template literal', () => {
    const body = " url: 'u', function: `() => $" + '{1}` '
    expect(mqlObjects(`<X mqlCode={{${body}}} />`)).toEqual([body])
  })

  test('the scanner spots a function key first or after another key', () => {
    expect(FUNCTION_KEY.test(" function: '() => 1'")).toBe(true)
    expect(FUNCTION_KEY.test("url: 'u', function: '() => 1'")).toBe(true)
    expect(FUNCTION_KEY.test("url: 'u', note: 'a function: here'")).toBe(false)
  })

  test('the scanner reads mqlCode, mql and request objects in page sources', () => {
    const body = " url: 'u', function: '() => 1' "
    expect(
      mqlObjects(`{ mqlCode: {${body}}, mql: {${body}}, request: {${body}} }`)
    ).toEqual([body, body, body])
  })
})
