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

const FUNCTION_REQUESTERS_BY_TOOL_PAGE = {
  'src/pages/tools/sitemap.js': 'src/helpers/get-sitemap-urls.js'
}

const FUNCTION_TOOL_PAGES = Object.keys(FUNCTION_REQUESTERS_BY_TOOL_PAGE)

const IMPORTS_REQUEST_CLIENT =
  /from '(?:helpers\/|\.\/|(?:\.\.\/)+(?:src\/)?helpers\/)(?:microlink|api-fetch|session-request)'/

const PASSES_FUNCTION_OPTION = /^\s+function: [A-Za-z_$][\w$]*,?$/m

const TOOL_CATALOG_PAGES = ['src/pages/free-tools.js', 'src/pages/tools.js']

const NO_ACCOUNT_PROMISE = /\bno (?:account|sign up|login)\b/i

const SITEMAP_CARVE_OUT = /\bexcept\b|\ball but\b/i

const BLANKET_NO_ACCOUNT_PHRASES = [
  'Free Tools for Developers: No Sign Up Required',
  'metadata debugger, sitemap extractor and more. No account required.',
  'Screenshot generators, metadata debuggers, and more. No login required.',
  'Every tool below is free to use with <b>no sign up</b> and <b>no credit card</b>.',
  "Every tool on this page is completely{' '} <b>free</b>, and requires <b>no account</b>."
]

const CARVED_OUT_PHRASES = [
  "Every tool below is free to use with <b>no credit card</b>, and all but the sitemap tool need{' '}\n <b>no sign up</b>.",
  'No credit card, and no account except for the sitemap tool.'
]

const NO_ACCOUNT_CLAIM = /\bno login\b|\bneeds no (?:account|key)\b/i

const GUARDED_PHRASES = [
  [KEYLESS_FUNCTION_CLAIMS[0], 'On the free plan, with or without an API key,'],
  [KEYLESS_FUNCTION_CLAIMS[0], 'with or without the free key'],
  [KEYLESS_FUNCTION_CLAIMS[1], 'the free endpoint and the free API key alike'],
  [KEYLESS_FUNCTION_CLAIMS[2], 'without a key or with the free key'],
  [KEYLESS_FUNCTION_CLAIMS[3], 'still work for everything except functions'],
  [NO_ACCOUNT_CLAIM, 'This page needs no login and no credit card.'],
  [NO_ACCOUNT_CLAIM, 'The tool needs no account.'],
  [NO_ACCOUNT_CLAIM, 'The tool needs no key.']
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

const blanketNoAccountSentences = source =>
  source
    .replace(/\{' '\}/g, ' ')
    .replace(/\s+/g, ' ')
    .split(/[.:'"`]/)
    .filter(
      sentence =>
        NO_ACCOUNT_PROMISE.test(sentence) && !SITEMAP_CARVE_OUT.test(sentence)
    )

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

  test('every module that sends a function request belongs to a listed tool page', () => {
    expect(functionRequesters()).toEqual(
      Object.values(FUNCTION_REQUESTERS_BY_TOOL_PAGE)
    )
  })

  test('a tool page that runs a function does not promise it needs no login', () => {
    const promising = FUNCTION_TOOL_PAGES.filter(file =>
      NO_ACCOUNT_CLAIM.test(read(file))
    )
    expect(promising).toEqual([])
  })

  test('a tool catalog listing the sitemap tool carves it out of every no account promise', () => {
    const promising = TOOL_CATALOG_PAGES.flatMap(file =>
      blanketNoAccountSentences(read(file)).map(
        sentence => `${file} → ${sentence.trim()}`
      )
    )
    expect(promising).toEqual([])
  })

  test.each(BLANKET_NO_ACCOUNT_PHRASES)(
    'a blanket no account promise is caught: %s',
    phrase => {
      expect(blanketNoAccountSentences(phrase)).not.toEqual([])
    }
  )

  test.each(CARVED_OUT_PHRASES)(
    'a promise that carves out the sitemap tool passes: %s',
    phrase => {
      expect(blanketNoAccountSentences(phrase)).toEqual([])
    }
  )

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
