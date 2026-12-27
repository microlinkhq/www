import { describe, expect, test } from 'vitest'

import { mqlCode } from '../../src/helpers/mql-code'
import {
  DOCS,
  codeFences,
  firstLine,
  mqlObjects,
  optionKey,
  read
} from '../utils/mql-examples'

const KEY_GATED_OPTIONS = [
  'scripts',
  'modules',
  'evaluate',
  'dedupe',
  'network'
]

const GATED_REQUESTS = {
  scripts: { scripts: 'https://example.com/a.js' },
  modules: { modules: 'https://example.com/a.mjs' },
  evaluate: { data: { title: { evaluate: 'document.title' } } },
  dedupe: {
    data: {
      photos: {
        selectorAll: 'img',
        attr: 'src',
        type: ['image', { dedupe: true }]
      }
    }
  },
  network: { network: 'https://example.com/*' }
}

const CREATES_CLIENT = /\bcreateClient\(/

const FUNCTION_AS_TYPE =
  /\btype:\s*\[?\s*['"`]?(?:\(|async\b|function\b\s*[\w$]*\s*\(|[\w$]+\s*=>)/

const KEY_REQUIREMENT_STATEMENTS = {
  'src/content/docs/api/parameters/scripts.md':
    'Scripts need an [API key](/docs/api/basics/authentication), and the free one works. Without one, the request fails with [ESCRIPTS](/docs/api/basics/error-codes#escripts)',
  'src/content/docs/api/parameters/modules.md':
    'Modules need an [API key](/docs/api/basics/authentication), and the free one works. Without one, the request fails with [EMODULES](/docs/api/basics/error-codes#emodules)',
  'src/content/docs/api/parameters/network.md':
    'It needs an [API key](/docs/api/basics/authentication), and the free one works. Without one, the request fails with [ENETWORK](/docs/api/basics/error-codes#enetwork)',
  'src/content/docs/api/parameters/data.md':
    'A rule with `evaluate` needs an [API key](/docs/api/basics/authentication), and the free one works. Without one, the request fails with [EEVALUATE](/docs/api/basics/error-codes#eevaluate)',
  'src/content/fragments/image-dedupe.md':
    'It needs an [API key](/docs/api/basics/authentication), and the free one works. Without one, the request fails with [EDEDUPE](/docs/api/basics/error-codes#ededupe)',
  'src/content/fragments/own-function-type.md':
    'It needs an [API key](/docs/api/basics/authentication), and the free one works. Without one, the request fails with [ETYPE](/docs/api/basics/error-codes#etype)',
  'src/content/docs/sdk/methods/extract/evaluate.md':
    'A rule with `evaluate` needs a client created with an `apiKey`, and the free one works',
  'src/content/docs/sdk/getting-started/cli.md':
    'Every subcommand except `search`, `function` and `network` runs on the free tier without credentials.',
  'src/content/docs/sdk/getting-started/overview.md':
    'So do the [scripts](/docs/api/parameters/scripts), [modules](/docs/api/parameters/modules) and [network](/docs/api/parameters/network) options and the [evaluate](/docs/sdk/methods/extract/evaluate) and [dedupe](/docs/sdk/methods/extract/type#images-without-duplicates) options of a rule, and [a function as its type](/docs/sdk/methods/extract/type#your-own-function).'
}

const keylessClientSnippets = pattern =>
  DOCS.flatMap(file =>
    codeFences(read(file))
      .filter(
        code =>
          CREATES_CLIENT.test(code) &&
          pattern.test(code) &&
          !/\bapiKey\b/.test(code)
      )
      .map(code => `${file} → ${firstLine(code)}`)
  )

const expectEverySnippetToReadTheKey = request => {
  const { CLI, ...snippets } = mqlCode('https://example.com', request)
  for (const [language, snippet] of Object.entries(snippets)) {
    expect([language, snippet]).toEqual([
      language,
      expect.stringContaining('MICROLINK_API_KEY')
    ])
  }
}

describe.each(KEY_GATED_OPTIONS)('%s needs an API key', option => {
  test('every generated snippet reads it from the environment', () => {
    expectEverySnippetToReadTheKey(GATED_REQUESTS[option])
  })

  test('no client snippet sends it without an apiKey', () => {
    expect(keylessClientSnippets(optionKey(option))).toEqual([])
  })
})

describe('a function as a rule type needs an API key', () => {
  test('every generated snippet reads it from the environment', () => {
    expectEverySnippetToReadTheKey({
      data: { title: { selector: 'h1', type: 'text => text' } }
    })
  })

  test('no client snippet sends it without an apiKey', () => {
    expect(keylessClientSnippets(FUNCTION_AS_TYPE)).toEqual([])
  })
})

describe('key requirement statements', () => {
  test.each(Object.entries(KEY_REQUIREMENT_STATEMENTS))(
    '%s says the option needs a key',
    (file, statement) => {
      expect(read(file)).toContain(statement)
    }
  )
})

test('the SDK overview lists every gated option among what a free key opens', () => {
  const freeKeyList = read('src/content/docs/sdk/getting-started/overview.md')
    .split('\n')
    .find(line => line.startsWith('Sign up for a free API key'))
  expect(
    KEY_GATED_OPTIONS.filter(
      option => !new RegExp(`\\b${option}\\b`).test(freeKeyList)
    )
  ).toEqual([])
})

describe('the SDK shared options', () => {
  const options = read('src/content/docs/sdk/getting-started/options.md')

  test.each(['scripts', 'modules', 'network'])(
    'list %s and say it needs a key',
    option => {
      const entry = options
        .split('\n')
        .find(line =>
          line.startsWith(`- [${option}](/docs/api/parameters/${option})`)
        )
      expect(entry).toContain('It needs an `apiKey`.')
    }
  )
})

describe('the scanner', () => {
  test.each([
    'type: text => 1',
    'type: (text) => 1',
    'type: async text => 1',
    'type: function (text) {}',
    'type: function toStock (text) {}',
    "type: 'text => 1'",
    "type: ['text => 1']"
  ])('spots %s as a function type', entry => {
    expect(FUNCTION_AS_TYPE.test(entry)).toBe(true)
  })

  test.each(["type: 'number'", "type: 'function'", "type: ['range', {}]"])(
    'leaves %s alone',
    entry => {
      expect(FUNCTION_AS_TYPE.test(entry)).toBe(false)
    }
  )

  test.each(KEY_GATED_OPTIONS)(
    'spots %s first or after another key',
    option => {
      expect(optionKey(option).test(` ${option}: 'x'`)).toBe(true)
      expect(optionKey(option).test(`url: 'u', ${option}: 'x'`)).toBe(true)
      expect(
        optionKey(option).test(`url: 'u', note: 'a ${option}: here'`)
      ).toBe(false)
    }
  )

  test('spots an option nested in another option', () => {
    const body = " url: 'u', screenshot: { scripts: 'x' } "
    expect(mqlObjects(`<X mqlCode={{${body}}} />`)).toEqual([body])
    expect(optionKey('scripts').test(body)).toBe(true)
  })

  test('reads an object that mqlCode names by identifier', () => {
    const body = " url: 'u', scripts: 'x' "
    expect(
      mqlObjects(`const EXAMPLE = {${body}}\n<X mqlCode={EXAMPLE} />`)
    ).toEqual([body])
    expect(mqlObjects('<X mqlCode={elsewhere} />')).toEqual([])
  })

  test('reads every declaration of the identifier, and a line break before the brace', () => {
    const keyed = " apiKey: 'k', scripts: 'x' "
    const keyless = " scripts: 'y' "
    const text = `const A = {${keyed}}\nconst A =\n{${keyless}}\n<X mqlCode={A} />`
    expect(mqlObjects(text)).toEqual([keyed, keyless])
  })
})
