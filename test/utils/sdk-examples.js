import fs from 'node:fs'
import { createRequire } from 'node:module'
import path from 'node:path'
import vm from 'node:vm'

const require = createRequire(import.meta.url)
const createClient = require('microlink.io')
const requireFromSdk = createRequire(require.resolve('microlink.io'))
const functionPacker = requireFromSdk('@microlink/function')

export const SDK_DOCS_DIR = path.join(process.cwd(), 'src/content/docs/sdk')

const AsyncFunction = (async () => {}).constructor

const SDK_IMPORT = /^import .* from 'microlink\.io'$/gm

const DECLARES_CLIENT = /const microlink = /

const JS_FENCE = /^```(?:js|javascript|ts)\n(.*?)^```$/gms

const SDK_EXAMPLE =
  /<SdkExample mqlCode=\{(\{.*?\})\}>\n\n```js\n(.*?)^```\n\n<\/SdkExample>/gms

export const sdkDocs = () =>
  fs
    .readdirSync(SDK_DOCS_DIR, { recursive: true })
    .filter(file => file.endsWith('.md'))
    .sort()
    .map(file => ({
      file,
      source: fs.readFileSync(path.join(SDK_DOCS_DIR, file), 'utf8')
    }))

export const sdkExamples = source =>
  [...source.matchAll(SDK_EXAMPLE)].map(match => ({
    mqlCode: vm.runInThisContext(`(${match[1]})`),
    code: match[2]
  }))

export const staticExamples = source => {
  const runnable = new Set(sdkExamples(source).map(({ code }) => code))
  return [...source.matchAll(JS_FENCE)]
    .map(match => match[1])
    .filter(code => !runnable.has(code))
}

const emptyReply = () =>
  new Response(JSON.stringify({ status: 'success', data: { results: [] } }), {
    headers: { 'content-type': 'application/json' }
  })

const readerGlobals = () => ({
  player: {},
  caption: {},
  document: { querySelector: () => ({ replaceChildren: () => {} }) },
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
    await run().catch(error => {
      if (requests.length === 0 || error instanceof ReferenceError) throw error
    })
  } finally {
    globalThis.fetch = fetch
    functionPacker.compress = compress
  }
  return requests
}

export const runSnippet = code => {
  const body = code.replace(SDK_IMPORT, '')
  const source = DECLARES_CLIENT.test(body)
    ? body
    : `const microlink = createClient()\n${body}`
  const scope = {
    createClient,
    MicrolinkError: createClient.MicrolinkError,
    process: { env: { MICROLINK_API_KEY: 'test-key' } },
    console: { log: () => {}, error: () => {} },
    ...readerGlobals()
  }
  const run = new AsyncFunction(...Object.keys(scope), source)
  return recordRequests(() => run(...Object.values(scope)))
}
