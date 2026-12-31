import fs from 'node:fs'
import { createRequire } from 'node:module'
import path from 'node:path'
import vm from 'node:vm'

const require = createRequire(import.meta.url)
const createClient = require('microlink.io')
const requireFromSdk = createRequire(require.resolve('microlink.io'))
const functionPacker = requireFromSdk('@microlink/function')

export const DOCS_DIR = path.join(process.cwd(), 'src/content/docs')

const RUNNABLE_SECTIONS = ['guides', 'sdk']

const AsyncFunction = (async () => {}).constructor

const PROVIDED_IMPORT =
  /^import .* from '(?:microlink\.io|\.\/embed-frame\.js)'$/gm

const DECLARES_CLIENT = /const microlink = /

const JS_FENCE =
  /^ {0,3}(`{3,}|~{3,}) *(?:js|jsx|javascript|mjs|cjs|ts|tsx)\b[^\n]*\n(.*?)^ {0,3}\1[`~]* *$/gms

const SDK_EXAMPLE =
  /<SdkExample mqlCode=\{(\{.*?\})\}>\n\n```js\n(.*?)^```\n\n<\/SdkExample>/gms

export const readDocs = () =>
  RUNNABLE_SECTIONS.flatMap(section =>
    fs
      .readdirSync(path.join(DOCS_DIR, section), { recursive: true })
      .filter(file => file.endsWith('.md'))
      .sort()
      .map(file => ({
        file: `${section}/${file}`,
        source: fs.readFileSync(path.join(DOCS_DIR, section, file), 'utf8')
      }))
  )

export const sdkExamples = source =>
  [...source.matchAll(SDK_EXAMPLE)].map(match => ({
    mqlCode: vm.runInThisContext(`(${match[1]})`),
    code: match[2],
    start: match.index,
    end: match.index + match[0].length
  }))

export const staticExamples = source => {
  const wrappers = sdkExamples(source)
  return [...source.matchAll(JS_FENCE)]
    .filter(
      ({ index }) =>
        !wrappers.some(({ start, end }) => index > start && index < end)
    )
    .map(match => match[2])
}

const emptyReply = () =>
  new Response(
    JSON.stringify({
      status: 'success',
      data: {
        results: [],
        insights: {},
        crawl: { total: 0, pages: [], errors: [], cursor: null }
      }
    }),
    {
      headers: { 'content-type': 'application/json' }
    }
  )

const unreadReply = () => {
  const value = new Proxy(() => {}, {
    get: (_, key) => {
      if (key === 'then') return undefined
      if (key === Symbol.iterator) return () => [value][Symbol.iterator]()
      if (key === Symbol.toPrimitive) return () => ''
      return value
    },
    apply: () => value
  })
  return value
}

const readerGlobals = () => ({
  player: {},
  caption: {},
  card: unreadReply(),
  document: {
    getElementById: () => ({ replaceChildren: () => {} }),
    querySelector: () => ({ replaceChildren: () => {} })
  },
  createEmbedFrame: () => {}
})

export const recordRequests = async run => {
  const requests = []
  const { fetch } = globalThis
  const { compress } = functionPacker
  functionPacker.compress = async code => String(code)
  globalThis.fetch = async request => {
    const headers = [...new Headers(request.headers)].filter(([name]) =>
      name.startsWith('x-api-header-')
    )
    requests.push(Object.assign(new URL(request.url ?? request), { headers }))
    return emptyReply()
  }
  try {
    await run()
  } finally {
    globalThis.fetch = fetch
    functionPacker.compress = compress
  }
  return requests
}

const createAnsweringClient = options => {
  const client = createClient(options)
  return new Proxy(
    {},
    {
      get: (_, key) =>
        typeof client[key] === 'function'
          ? async (...args) => {
            await client[key](...args)
            return unreadReply()
          }
          : unreadReply()
    }
  )
}

export const runSnippet = code => {
  const body = code.replace(PROVIDED_IMPORT, '')
  const source = DECLARES_CLIENT.test(body)
    ? body
    : `const microlink = createClient()\n${body}`
  const scope = {
    createClient: createAnsweringClient,
    MicrolinkError: createClient.MicrolinkError,
    process: { env: { MICROLINK_API_KEY: 'test-key' } },
    console: { log: () => {}, error: () => {} },
    ...readerGlobals()
  }
  const run = new AsyncFunction(...Object.keys(scope), source)
  return recordRequests(() => run(...Object.values(scope)))
}
