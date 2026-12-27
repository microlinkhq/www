import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname } from 'node:path'
import createClient from 'microlink.io'
import { helpText, run } from 'microlink.io/cli'
import { afterEach, describe, expect, test, vi } from 'vitest'

import { mqlCode } from '../../../src/helpers/mql-code.js'
import {
  PAIRS_TIMEOUT,
  PHONES,
  namesThatDiffer,
  pairsOfOptions,
  paramsOf
} from '../../utils/mql-options.js'

const URL_WITH_QUERY = "https://example.com/it's?a=1&b=$c#d!!"

const LINKS = { selectorAll: 'a', attr: 'href', type: 'url' }
const IMAGES = { selectorAll: 'img', attr: 'src', type: 'url' }
const EMAILS = { selector: 'html', attr: 'html', type: 'email' }
const TECHNOLOGIES = { technologies: true, lighthouse: false }
const LIGHTHOUSE = { technologies: false, lighthouse: true }

const PRODUCTS = {
  screenshot: { screenshot: true },
  pdf: { pdf: true },
  embed: { iframe: true },
  video: { video: true },
  audio: { audio: true },
  technologies: { insights: TECHNOLOGIES },
  lighthouse: { insights: LIGHTHOUSE },
  markdown: { data: { markdown: { attr: 'markdown' } } },
  html: { data: { html: { attr: 'html' } } },
  text: { data: { text: { attr: 'text' } } },
  links: { data: { links: LINKS } },
  images: { data: { images: IMAGES } },
  emails: { data: { emails: EMAILS } },
  phones: { data: { phones: PHONES } },
  extract: { data: { title: { selector: 'h1' } } }
}

const productFlags = product =>
  helpText(product)
    .split('\nBrowser\n')[0]
    .split('--api-key')[0]
    .match(/(?<=--)(?!no-)\w+/g)
    ?.filter(flag => flag !== 'meta' && flag !== 'data') ?? []

const toShellArguments = command =>
  execFileSync('bash', [
    '-c',
    `microlink() { printf '%s\\0' "$@"; }\n${command}`
  ])
    .toString()
    .split('\0')
    .slice(0, -1)

const toShellArgumentsOfAll = commands =>
  execFileSync('bash', {
    input: `microlink() { printf '%s\\0' "$@"; printf '\\1\\0'; }\n${commands.join(
      '\n'
    )}\n`,
    maxBuffer: Infinity
  })
    .toString()
    .split('\u0001\0')
    .slice(0, -1)
    .map(argv => argv.split('\0').slice(0, -1))

const sentBy = async argv => {
  const requests = []
  vi.stubGlobal('fetch', async request => {
    requests.push(request.url)
    return Response.json({ status: 'success', data: { insights: {} } })
  })
  await run(argv, {
    stdout: { write: () => {} },
    stderr: { write: () => {} },
    env: {},
    exit: code => code,
    readApiKey: () => {}
  })
  expect(requests).toHaveLength(1)
  return paramsOf(requests[0])
}

const expectedParams = (url, { headers, ...options }) => ({
  ...paramsOf(createClient().apiUrl(url, options)),
  ...Object.fromEntries(
    Object.entries(headers ?? {}).map(([name, value]) => [
      `headers.${name}`,
      value
    ])
  )
})

afterEach(() => vi.unstubAllGlobals())

test('leaves out the CLI example when the shell cannot send its URL', () => {
  expect(mqlCode('https://a.com/\0')).not.toHaveProperty('CLI')
})

describe('the microlink.io CLI sends what the CLI example shows', () => {
  test.each(Object.entries(PRODUCTS))(
    'uses the %s command',
    async (product, options) => {
      const argv = toShellArguments(mqlCode(URL_WITH_QUERY, options).CLI)
      expect(argv.slice(0, 2)).toEqual([product, URL_WITH_QUERY])
      expect(await sentBy(argv)).toEqual(
        expectedParams(URL_WITH_QUERY, { ...options, meta: false })
      )
    }
  )

  test.each(
    Object.keys(PRODUCTS).flatMap(product =>
      productFlags(product).map(flag => [product, flag])
    )
  )('keeps --%s.%s in the request', async (product, flag) => {
    const options = PRODUCTS[product]
    const [[option, value]] = Object.entries(options)
    const nested = {
      [option]: ['data', 'insights'].includes(option)
        ? { ...value, [product]: { ...value[product], [flag]: 'a b' } }
        : { [flag]: 'a b' }
    }
    const argv = toShellArguments(mqlCode('https://a.com', nested).CLI)
    if (option !== 'data' || flag === 'selector') {
      expect(argv.slice(0, 2)).toEqual([product, 'https://a.com'])
      expect(argv).toContain(`--${flag}`)
    }
    expect(await sentBy(argv)).toEqual(
      expectedParams('https://a.com', { ...nested, meta: false })
    )

    const clashing = { ...options, [flag]: 'a b' }
    expect(
      await sentBy(toShellArguments(mqlCode('https://a.com', clashing).CLI))
    ).toEqual(
      expectedParams('https://a.com', {
        ...clashing,
        ...(option === 'data' && { meta: false })
      })
    )
  })

  test.each([
    [{}],
    [{ meta: false }],
    [{ meta: null, screenshot: true }],
    [{ meta: true, screenshot: true }],
    [{ meta: { title: true }, data: { title: { selector: 'h1' } } }],
    [{ screenshot: true, pdf: { format: 'A4' } }],
    [{ screenshot: true, filter: 'title' }],
    [{ screenshot: true, video: true }],
    [{ pdf: true, audio: true }],
    [{ pdf: true, palette: true }],
    [{ iframe: true, function: '() => 1' }],
    [{ insights: TECHNOLOGIES, data: { title: { selector: 'h1' } } }],
    [{ screenshot: {}, ttl: '1d' }],
    [{ screenshot: { overlay: { browser: 'dark' }, type: 'png' } }],
    [{ pdf: { margin: { top: '1cm' } } }],
    [{ insights: true }],
    [{ insights: { technologies: true, lighthouse: true } }],
    [{ insights: { technologies: true } }],
    [{ insights: { lighthouse: true } }],
    [{ video: 'a' }],
    [{ insights: { technologies: false, lighthouse: false } }],
    [{ insights: { lighthouse: { preset: 'desktop' }, technologies: false } }],
    [{ data: { text: { attr: 'text', selectorAll: ['h1', 'h2'] } } }],
    [{ function: '({ page }) => {\n  return `it\'s "$x" !!\\d`\n}' }],
    [{ click: ['-a', '--b', "'c", '日本 🎉', '$HOME', '`id`'] }],
    [{ device: 'NaN', timeout: 5, retry: '-5', ttl: 0 }]
  ])('matches the API request for %j', async options => {
    const { CLI } = mqlCode(URL_WITH_QUERY, options)
    expect(CLI).toMatch(/^microlink 'https/)
    expect(await sentBy(toShellArguments(CLI))).toEqual(
      expectedParams(URL_WITH_QUERY, options)
    )
  })

  test(
    'every pair of options',
    async () => {
      const examples = pairsOfOptions()
        .filter(options => !options.headers)
        .map(options => ({
          options,
          command: mqlCode('https://a.com', options).CLI
        }))
        .filter(({ command }) => command)
      const argvs = toShellArgumentsOfAll(
        examples.map(({ command }) => command)
      )
      expect(argvs).toHaveLength(examples.length)
      const wrong = []
      for (const [index, argv] of argvs.entries()) {
        const { options, command } = examples[index]
        const names = namesThatDiffer({
          url: 'https://a.com',
          options,
          requests: [await sentBy(argv)],
          comparesMeta: argv[0] === 'https://a.com' || 'meta' in options
        })
        if (names.length > 0) wrong.push(`${command}: ${names}`)
      }
      expect(wrong).toEqual([])
    },
    PAIRS_TIMEOUT
  )

  test('keeps shared options next to a command', async () => {
    const options = {
      screenshot: { fullPage: true, omitBackground: false },
      viewport: { width: 1280, isMobile: true },
      pdf: false,
      ttl: '1d',
      screenshotLabel: 'a',
      prerenderedtype: 'a',
      headers: { 'Accept-Language': 'es' }
    }
    const argv = toShellArguments(mqlCode('https://a.com', options).CLI)
    expect(argv[0]).toBe('screenshot')
    expect(await sentBy(argv)).toEqual(
      expectedParams('https://a.com', { ...options, meta: false })
    )
  })

  test('escapes the control characters that a shell does not paste', async () => {
    const options = { styles: '\t\r\x7f\x85\n!' }
    const { CLI } = mqlCode('https://a.com', options)
    expect(CLI).toContain("$'\\x09''")
    expect(CLI).toContain("$'\\x0d''")
    expect(CLI).toContain("$'\\x7f''\x85\n!'")
    expect(await sentBy(toShellArguments(CLI))).toEqual(
      expectedParams('https://a.com', options)
    )
  })

  test.each([
    [{ links: { attr: 'href', type: 'url' } }],
    [{ links: { ...LINKS, evaluate: 'a' } }],
    [{ phones: { ...PHONES, evaluate: 'a' } }],
    [{ phones: { selectorAll: 'a', type: 'phone' } }]
  ])('extracts %j, which its own command would change', async data => {
    const argv = toShellArguments(mqlCode('https://a.com', { data }).CLI)
    expect(argv[0]).toBe('extract')
    expect(await sentBy(argv)).toEqual(
      expectedParams('https://a.com', { data, meta: false })
    )
  })

  test.each([['US'], [['US', 'ES']]])(
    'sends the phone country %j',
    async country => {
      const data = { phones: { ...PHONES, type: ['phone', { country }] } }
      const argv = toShellArguments(mqlCode('https://a.com', { data }).CLI)
      expect(argv.slice(0, 2)).toEqual(['phones', 'https://a.com'])
      expect(await sentBy(argv)).toEqual(
        expectedParams('https://a.com', { data, meta: false })
      )
    }
  )

  test('sends extract rules and options', async () => {
    const options = {
      data: { "it's": [{ selector: '007', attr: ['"a"', ''] }] },
      ttl: '1d'
    }
    const argv = toShellArguments(mqlCode('https://a.com', options).CLI)
    expect(argv.slice(0, 3)).toEqual(['extract', 'https://a.com', '--data'])
    expect(await sentBy(argv)).toEqual(
      expectedParams('https://a.com', { ...options, meta: false })
    )
  })

  test.each(['markdown', 'html', 'text'])(
    'prints the embedded %s with its command',
    embed => {
      const options = { data: { [embed]: { attr: embed } }, embed }
      expect(mqlCode('https://a.com', options).CLI).toBe(
        `microlink ${embed} https://a.com`
      )
    }
  )

  test.each([
    ...['', ' ', '007', '1.0', '0x10', '1e3'].map(device => ({ device })),
    ...[
      '',
      '-a',
      'no-a',
      'http.header.a',
      'a=b',
      '_',
      'H',
      'api-key',
      'data',
      'detach',
      'endpoint',
      'file',
      'header',
      'help',
      'html',
      'markdown',
      'stream',
      'trace',
      'trace-full'
    ].map(name => ({ screenshot: true, [name]: 'a' })),
    { device: 'a\0' },
    { 'a\0': 'a' },
    { 'a\n=b': 'a' },
    { screenshot: true, embed: 'screenshot' },
    { screenshot: true, embed: 'screenshot.url' },
    { data: { title: { selector: 'h1' } }, embed: 'title' },
    { data: { text: { attr: 'text' } }, embed: 'url' },
    { embed: false }
  ])('leaves out the CLI example when it cannot send %j', options => {
    const { CLI, ...snippets } = mqlCode('https://a.com', options)
    expect(CLI).toBeUndefined()
    expect(Object.keys(snippets)).toEqual([
      'cURL',
      'JavaScript',
      'Python',
      'Ruby',
      'PHP',
      'Golang'
    ])
    expect(mqlCode('https://a.com', options)).not.toHaveProperty('CLI')
  })

  test('names every string option the CLI parses', () => {
    const require = createRequire(import.meta.url)
    const argvSource = readFileSync(
      require.resolve('./argv.js', {
        paths: [dirname(require.resolve('microlink.io/cli'))]
      }),
      'utf8'
    )
    const helperSource = readFileSync(
      new URL('../../../src/helpers/mql-code.js', import.meta.url),
      'utf8'
    )
    const declared = [
      ...argvSource.match(/string:\s*\[([^\]]+)\]/)[1].matchAll(/'([^']+)'/g)
    ].map(match => match[1])
    const handled = helperSource
      .match(/const CLI_STRING_OPTION =\s*\/\^\(\?:([^)]+)\)\$\//)[1]
      .split('|')

    expect(handled.sort()).toEqual(declared.sort())
  })

  test.each([
    ['email', '007'],
    ['email', true],
    ['email', ''],
    ['email', '1.0'],
    ['email', '-5'],
    ['email', ' '],
    ['plan', 'pro'],
    ['plan', true],
    ['plan', '1e3'],
    ['network', '007'],
    ['network', '1.0']
  ])('sends --%s %j', async (name, value) => {
    const options = { [name]: value }
    const { CLI } = mqlCode('https://a.com', options)
    expect(await sentBy(toShellArguments(CLI))).toEqual(
      expectedParams('https://a.com', options)
    )
  })
})
