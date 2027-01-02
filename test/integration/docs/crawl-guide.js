import { spawn } from 'node:child_process'
import { createHmac } from 'node:crypto'
import {
  mkdirSync,
  mkdtempSync,
  rmSync,
  symlinkSync,
  writeFileSync
} from 'node:fs'
import { createServer } from 'node:http'
import { createRequire } from 'node:module'
import { connect } from 'node:net'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { runInNewContext } from 'node:vm'
import { afterAll, afterEach, beforeAll, describe, expect, test } from 'vitest'

import { mqlObjects, read } from '../../utils/mql-examples'

const guide = read('src/content/docs/guides/common/crawl-a-site.md')

const [crawlScript, serverScript] = Array.from(
  guide.matchAll(/```js\n([\s\S]*?)```/g),
  ([, code]) => code
)

const NO_WAIT = '0.001'
const OUTPUT_WAIT = { timeout: 20000 }
const SERVER_TEST = { timeout: 30000 }

const API_KEY = 'MyApiKey0123456789'

const require = createRequire(import.meta.url)

const signed = (body, secret = API_KEY) => {
  const id = 'msg_1'
  const timestamp = Math.floor(Date.now() / 1000)
  const signature = createHmac('sha256', secret)
    .update(`${id}.${timestamp}.${body}`)
    .digest('base64')
  return {
    'webhook-id': id,
    'webhook-timestamp': String(timestamp),
    'webhook-signature': `v1,${signature}`
  }
}

let directory
const children = new Set()

const start = (script, env = {}) => {
  const file = join(directory, 'script.mjs')
  writeFileSync(file, script)
  const child = spawn(process.execPath, [file], {
    env: { ...process.env, MICROLINK_API_KEY: 'key', ...env }
  })
  let output = ''
  child.stdout.on('data', chunk => (output += chunk))
  child.stderr.on('data', chunk => (output += chunk))
  children.add(child)
  const exited = new Promise(resolve =>
    child.on('close', code => {
      children.delete(child)
      resolve(code)
    })
  )
  return { child, exited, read: () => output }
}

afterEach(() => children.forEach(child => child.kill()))

const listen = handler =>
  new Promise(resolve => {
    const server = createServer(handler)
    server.listen(0, () => resolve(server))
  })

const crawl = async (answers, source = crawlScript) => {
  const calls = []
  let patterns
  const api = await listen((request, response) => {
    const { searchParams } = new URL(request.url, 'http://api')
    patterns = searchParams.getAll('crawl.exclude')
    calls.push({
      key: request.headers['x-api-key'],
      ...Object.fromEntries(searchParams)
    })
    const { status, body, retryAfter = NO_WAIT } = answers.shift()
    response.writeHead(status, retryAfter ? { 'retry-after': retryAfter } : {})
    response.end(typeof body === 'string' ? body : JSON.stringify(body))
  })
  const script = source.replace(
    'https://pro.microlink.io',
    `http://localhost:${api.address().port}`
  )
  const { exited, read } = start(script)
  const code = await exited
  api.close()
  return { code, calls, patterns, output: read() }
}

const running = (crawl = {}) => ({
  status: 202,
  body: {
    status: 'pending',
    data: {
      crawl: { started: true, total: 3, completed: 1, failed: 0, ...crawl }
    }
  }
})

const ended = (crawl = {}) => ({
  status: 200,
  body: {
    status: 'success',
    data: {
      crawl: {
        completed: 2,
        failed: 1,
        stopped: null,
        cursor: null,
        pages: [{ url: 'a', data: { markdown: '# A' }, error: null }],
        ...crawl
      }
    }
  }
})

beforeAll(() => {
  directory = mkdtempSync(join(tmpdir(), 'crawl-guide-'))
  const modules = join(directory, 'node_modules')
  mkdirSync(modules)
  symlinkSync(
    dirname(dirname(require.resolve('standardwebhooks'))),
    join(modules, 'standardwebhooks'),
    'junction'
  )
})

afterAll(() => rmSync(directory, { recursive: true, force: true }))

describe('the script that waits for the crawl', () => {
  test('waits, follows the cursor and lists every page', async () => {
    const failedPage = { url: 'b', data: null, error: { code: 'ENOTFOUND' } }
    const { code, calls, output } = await crawl([
      running(),
      ended({ cursor: 'next' }),
      ended({ pages: [failedPage] })
    ])
    expect(code).toBe(0)
    expect(calls.map(call => call['crawl.start'])).toEqual([
      undefined,
      'false',
      'false'
    ])
    expect(calls.map(call => call['crawl.cursor'])).toEqual([
      undefined,
      undefined,
      'next'
    ])
    expect(new Set(calls.map(({ key }) => key))).toEqual(new Set(['key']))
    expect(output.trim().split('\n')).toEqual([
      '1 of 3 pages',
      'a 3 characters',
      'b ENOTFOUND',
      '2 completed, 1 failed'
    ])
  })

  test('can still start the crawl while nothing started it', async () => {
    const { calls, output } = await crawl([
      running({ started: false, total: null, completed: 0 }),
      ended()
    ])
    expect(calls.at(-1)).not.toHaveProperty(['crawl.start'])
    expect(output).toContain('0 of ? pages')
  })

  test.each([
    [503, { code: 'ECRAWLQUEUE' }],
    [503, 'not JSON'],
    [429, { code: 'ECONCURRENCY' }]
  ])('sends the request again after a %i %j', async (status, body) => {
    const { code, calls } = await crawl([{ status, body }, ended()])
    expect(code).toBe(0)
    expect(calls).toHaveLength(2)
  })

  test.each([
    [429, { code: 'ERATE', message: 'Used up' }, '429 ERATE'],
    [429, { message: 'Limit Exceeded' }, '429 Limit Exceeded'],
    [400, { code: 'EINVALQUERY' }, '400 EINVALQUERY']
  ])('gives up on a %i %j', async (status, body, message) => {
    const { code, calls, output } = await crawl([{ status, body }])
    expect(code).toBe(1)
    expect(calls).toHaveLength(1)
    expect(output).toContain(message)
  })

  test('lists the fields of a page when it has no Markdown', async () => {
    const data = { title: 'A', pdf: { url: 'https://cdn.microlink.io/a.pdf' } }
    const { code, output } = await crawl([
      ended({ pages: [{ url: 'a', data, error: null }] })
    ])
    expect(code).toBe(0)
    expect(output).toContain('a title, pdf\n')
  })

  test('waits the seconds of the answer, or 30 without them', async () => {
    const script = crawlScript.replace(
      "import { setTimeout } from 'node:timers/promises'",
      "const setTimeout = async ms => console.log('wait', ms)"
    )
    const { code, output } = await crawl(
      [
        { ...running(), retryAfter: '7' },
        { status: 503, body: {}, retryAfter: null },
        ended()
      ],
      script
    )
    expect(code).toBe(0)
    expect(output.match(/^wait \d+$/gm)).toEqual(['wait 7000', 'wait 30000'])
  })

  test('counts the failed pages in the progress', async () => {
    const { output } = await crawl([running({ failed: 1 }), ended()])
    expect(output).toContain('2 of 3 pages')
  })

  test('counts the characters of an empty page', async () => {
    const page = { url: 'a', data: { markdown: '' }, error: null }
    const { output } = await crawl([ended({ pages: [page] })])
    expect(output).toContain('a 0 characters')
  })

  test('sends each pattern of a list on its own', async () => {
    const script = crawlScript.replace(
      "['/docs/guides/pdf/troubleshooting']",
      "['/a/*', '/b/*']"
    )
    const { patterns } = await crawl([ended()], script)
    expect(script).not.toBe(crawlScript)
    expect(patterns).toEqual(['/a/*', '/b/*'])
  })

  test('says why the crawl stopped', async () => {
    const { output } = await crawl([ended({ stopped: 'quota' })])
    expect(output).toContain('Stopped: quota')
  })
})

describe('the server that receives the webhook', SERVER_TEST, () => {
  const receive = async () => {
    const server = start(
      serverScript.replace(
        'server.listen(3000)',
        'server.listen(0, () => console.log(server.address().port))'
      ),
      { MICROLINK_API_KEY: API_KEY }
    )
    await expect.poll(server.read, OUTPUT_WAIT).toMatch(/^\d+\n/)
    const [port] = server.read().split('\n')
    return {
      port,
      read: server.read,
      output: () => server.read().slice(port.length + 1),
      post: async (body, headers) => {
        const { status } = await fetch(`http://localhost:${port}`, {
          method: 'POST',
          headers,
          body
        })
        return status
      },
      stop: () => {
        server.child.kill()
        return server.exited
      }
    }
  }

  const abortUpload = port =>
    new Promise(resolve => {
      const socket = connect(Number(port), 'localhost', () => {
        socket.write(
          'POST / HTTP/1.1\r\nHost: api\r\nContent-Length: 100\r\n\r\nabc',
          () => socket.end()
        )
      })
      socket.on('close', resolve)
      socket.resume()
    })

  const deliver = async (body, headers) => {
    const server = await receive()
    const status = await server.post(body, headers)
    if (status === 204) {
      await expect.poll(server.read, OUTPUT_WAIT).toContain('completed')
    }
    await server.stop()
    return { status, output: server.output() }
  }

  test('takes a signed delivery, says why it stopped and what is left', async () => {
    const crawl = { stopped: 'quota', cursor: 'next' }
    const body = JSON.stringify(ended(crawl).body).replaceAll(',', ', ')
    const { status, output } = await deliver(body, signed(body))
    expect(status).toBe(204)
    expect(output.trim().split('\n')).toEqual([
      '2 completed, 1 failed',
      'a',
      'Stopped: quota',
      'More pages at the cursor next'
    ])
  })

  test('survives a signed delivery without a crawl', async () => {
    const body = JSON.stringify({ status: 'fail' })
    const server = await receive()
    expect(await server.post(body, signed(body))).toBe(204)
    expect(await server.post('{}', signed('{}', 'other'))).toBe(401)
    await server.stop()
  })

  test('refuses a delivery that somebody changed', async () => {
    const { status, output } = await deliver('{}', signed('{"a":1}'))
    expect(status).toBe(401)
    expect(output).toBe('')
  })

  const bodyOf = bytes =>
    JSON.stringify({ status: 'fail', padding: 'x'.repeat(bytes) })

  test('takes a delivery as big as the API sends, and no huge one', async () => {
    const server = await receive()
    const full = bodyOf(8_000_000)
    expect(await server.post(full, signed(full))).toBe(204)
    const huge = bodyOf(16_000_000)
    const status = await server.post(huge, signed(huge)).catch(() => 'closed')
    expect(status).not.toBe(204)
    expect(await server.post(full, signed(full))).toBe(204)
    await server.stop()
  })

  test('stays up when an upload stops in the middle', async () => {
    const server = await receive()
    await abortUpload(server.port)
    const body = JSON.stringify(ended().body)
    expect(await server.post(body, signed(body))).toBe(204)
    await server.stop()
  })
})

const limitOf = code => code.match(/\blimit: (\d+)/)[1]

test('every crawl of the guide has a limit, and the webhook starts its own', () => {
  const crawls = mqlObjects(guide).filter(code => code.includes('crawl: {'))
  expect(crawls).toHaveLength(2)
  expect(new Set(crawls.map(limitOf)).size).toBe(crawls.length)
  expect(crawlScript).toMatch(/'crawl\.limit': \d+/)
})

const evaluate = code => runInNewContext(`(${code})`)

test('the script starts the same crawl as the request of step 2', () => {
  const [step] = mqlObjects(guide).filter(code => code.includes('crawl: {'))
  const { url, crawl, ...params } = evaluate(`{${step}}`)
  const query = evaluate(crawlScript.match(/const query = (\{[\s\S]*?\n\})/)[1])
  delete query['crawl.pageSize']
  expect(query).toEqual({
    url,
    'crawl.include': [crawl.include],
    'crawl.exclude': [crawl.exclude],
    'crawl.limit': crawl.limit,
    ...params
  })
})

test('a crawl with a depth gets a limit over the listed total, and loses the found pages first', () => {
  expect(guide).toContain(
    'With `depth`, leave room above that `total`: the page you send'
  )
  expect(guide).toContain('the listed pages come first and the ones found')
})

test('a crawl expires a default ttl after its end, and a longer one is set before it starts', () => {
  expect(guide).toContain(
    'expire {DEFAULT_TTL_HOURS} hours after the crawl ends, whether you read them or not'
  )
  expect(guide).toContain("such as `ttl: '7d'`, to `query` before you start")
  expect(guide).not.toMatch(/\b\d+ days\b/)
})
