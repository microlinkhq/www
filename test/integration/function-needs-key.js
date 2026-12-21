import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import { describe, expect, test } from 'vitest'

const MQL_OBJECT_OPENERS = [
  { opener: 'mqlCode={{', depth: 2 },
  { opener: 'mqlCode: {', depth: 1 },
  { opener: 'mql: {', depth: 1 },
  { opener: 'request: {', depth: 1 }
]

const CARRIES_KEY = /\bapiKey:|\bpro: true\b/

const FUNCTION_KEY = /(?:^|[{,])\s*function:/m

const KEYLESS_FUNCTION_CLAIMS = [
  /\bwith or without (?:an?|the) (?:free )?(?:API )?key\b/i,
  /\bthe free endpoint and the free API key alike\b/i,
  /\bwithout a key or with the free key\b/i
]

const FUNCTION_TOOL_PAGES = ['src/pages/tools/sitemap.js']

const TOOL_CATALOG_PAGES = ['src/pages/free-tools.js', 'src/pages/tools.js']

const SITEMAP_TOOL_IN_NO_ACCOUNT_LIST = /sitemap extractor[^.]*\.\s*No account/i

const EVERY_TOOL_NEEDS_NO_ACCOUNT =
  /every tool[^.]*(?:requires|needs?)\s*(?:<b>)?no (?:account|sign up)/i

const NO_ACCOUNT_CLAIM = /\bno login\b|\bneeds no (?:account|login|key)\b/i

const trackedFiles = (...paths) =>
  execFileSync('git', ['ls-files', '-z', '--', ...paths], { encoding: 'utf8' })
    .split('\0')
    .filter(Boolean)

const DOCS = trackedFiles('src/content').filter(file => file.endsWith('.md'))
const SOURCES = trackedFiles('src').filter(file =>
  /\.(?:md|js|jsx)$/.test(file)
)

const read = file => fs.readFileSync(file, 'utf8')

const closingBraceOf = (text, start, openDepth) => {
  const templateDepths = []
  let depth = openDepth
  let quote = null
  for (let index = start; index < text.length; index++) {
    const char = text[index]
    if (quote) {
      if (char === '\\') index++
      else if (quote === '`' && char === '$' && text[index + 1] === '{') {
        templateDepths.push(depth++)
        quote = null
        index++
      } else if (char === quote) quote = null
      continue
    }
    if (char === '"' || char === "'" || char === '`') quote = char
    else if (char === '{') depth++
    else if (char === '}') {
      depth--
      if (depth === templateDepths.at(-1)) {
        templateDepths.pop()
        quote = '`'
      } else if (depth === 0) return index
    }
  }
  throw new Error(`unbalanced block at ${start}`)
}

const mqlObjects = text =>
  MQL_OBJECT_OPENERS.flatMap(({ opener, depth }) => {
    const blocks = []
    for (
      let from = text.indexOf(opener);
      from !== -1;
      from = text.indexOf(opener, from + 1)
    ) {
      const start = from + opener.length
      const end = closingBraceOf(text, start, depth) - depth + 1
      blocks.push(text.slice(start, end))
    }
    return blocks
  })

const firstLine = block => block.trim().split('\n')[0]

const keylessFunctionExamples = () =>
  SOURCES.flatMap(file =>
    mqlObjects(read(file))
      .filter(block => FUNCTION_KEY.test(block))
      .filter(block => !CARRIES_KEY.test(block))
      .map(block => `${file} → ${firstLine(block)}`)
  )

const keylessClientsRunningFunctions = () =>
  DOCS.flatMap(file =>
    [...read(file).matchAll(/```[a-z]*\n([\s\S]*?)```/g)]
      .map(([, code]) => code)
      .filter(
        code =>
          (/microlink\.function\(/.test(code) &&
            /createClient\(\)/.test(code)) ||
          (/\bmql\(/.test(code) &&
            /\bfunction:/.test(code) &&
            !/\bapiKey\b/.test(code))
      )
      .map(code => `${file} → ${firstLine(code)}`)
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
  test('every function example object carries an apiKey', () => {
    expect(keylessFunctionExamples()).toEqual([])
  })

  test('no snippet runs a function from a client or mql call without an apiKey', () => {
    expect(keylessClientsRunningFunctions()).toEqual([])
  })

  test('no copy says a function runs with or without a key', () => {
    expect(keylessFunctionClaims()).toEqual([])
  })

  test('a tool page that runs a function does not promise it needs no login', () => {
    const promising = FUNCTION_TOOL_PAGES.filter(file =>
      NO_ACCOUNT_CLAIM.test(read(file))
    )
    expect(promising).toEqual([])
  })

  test('a tool catalog listing the sitemap tool does not say every tool needs no account', () => {
    const promising = TOOL_CATALOG_PAGES.filter(file => {
      const source = read(file).replace(/\s+/g, ' ')
      return (
        SITEMAP_TOOL_IN_NO_ACCOUNT_LIST.test(source) ||
        EVERY_TOOL_NEEDS_NO_ACCOUNT.test(source)
      )
    })
    expect(promising).toEqual([])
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

  test('the scanner reads mqlCode and mql objects in page sources', () => {
    const body = " url: 'u', function: '() => 1' "
    expect(mqlObjects(`{ mqlCode: {${body}}, mql: {${body}} }`)).toEqual([
      body,
      body
    ])
  })
})
