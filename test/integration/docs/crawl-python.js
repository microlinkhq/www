import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { execFileSync } from 'node:child_process'
import { afterAll, beforeAll, describe, expect, test } from 'vitest'

import { codeFences, read } from '../../utils/mql-examples'
import { CRAWL_PAGE } from '../../utils/crawl-docs'

const REQUESTS_STUB = `import json, os

answers = json.loads(os.environ["ANSWERS"])

class Response:
    def __init__(self, answer):
        self.status_code = answer["status"]
        self.headers = answer["headers"]
        self.body = answer["body"]

    def raise_for_status(self):
        if self.status_code >= 400:
            raise SystemExit("raised " + str(self.status_code))

    def json(self):
        if self.body is None:
            raise ValueError("no JSON")
        return self.body

def get(url, params, headers):
    with open(os.environ["CALLS"], "a") as calls:
        calls.write(json.dumps({"cursor": params.get("crawl.cursor"), "start": params.get("crawl.start")}) + "\\n")
    return Response(answers.pop(0))
`

const TIME_STUB = `import json, os

def sleep(seconds):
    with open(os.environ["CALLS"], "a") as calls:
        calls.write(json.dumps({"slept": seconds}) + "\\n")
`

const loop = codeFences(read(CRAWL_PAGE)).find(code =>
  code.includes('import requests')
)

const runWithStubs = `import sys
sys.path.insert(0, ".")
import importlib.util
spec = importlib.util.spec_from_file_location("time", "time_stub.py")
sys.modules["time"] = importlib.util.module_from_spec(spec)
spec.loader.exec_module(sys.modules["time"])
${loop}`

const running = {
  status: 202,
  headers: { 'retry-after': '30' },
  body: {
    status: 'pending',
    data: { crawl: { started: true, total: 2, completed: 1 } }
  }
}

const refused = (status, code, headers = {}) => ({
  status,
  headers,
  body: { status: 'fail', code }
})

const page = (url, code = null) => ({ url, error: code && { code } })

const ended = ({ pages, cursor = null, stopped = null }) => ({
  status: 200,
  headers: {},
  body: { data: { crawl: { completed: 2, failed: 1, stopped, pages, cursor } } }
})

let directory

const run = answers => {
  const calls = join(directory, 'calls')
  writeFileSync(calls, '')
  const output = execFileSync('python3', ['-c', runWithStubs], {
    cwd: directory,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
    env: {
      ...process.env,
      MICROLINK_API_KEY: 'key',
      ANSWERS: JSON.stringify(answers),
      CALLS: calls
    }
  })
  return {
    lines: output.trim().split('\n'),
    calls: readFileSync(calls, 'utf8').trim().split('\n').map(JSON.parse)
  }
}

const asked = ({ cursor = null, start = null } = {}) => ({ cursor, start })

const onlyReads = { start: 'false' }

describe('the Python loop of the crawl parameter page', () => {
  beforeAll(() => {
    directory = mkdtempSync(join(tmpdir(), 'crawl-loop-'))
    writeFileSync(join(directory, 'requests.py'), REQUESTS_STUB)
    writeFileSync(join(directory, 'time_stub.py'), TIME_STUB)
  })

  afterAll(() => rmSync(directory, { recursive: true, force: true }))

  test('waits as long as it is told, then follows the cursor to the end', () => {
    const { lines, calls } = run([
      running,
      ended({ pages: [page('a')], cursor: 'next' }),
      ended({ pages: [page('b', 'ENOTFOUND')] })
    ])
    expect(calls).toEqual([
      asked(),
      { slept: 30 },
      asked(onlyReads),
      asked({ ...onlyReads, cursor: 'next' })
    ])
    expect(lines).toEqual(['2 completed, 1 failed', 'a ok', 'b ENOTFOUND'])
  })

  test.each([
    [503, 'ECRAWLQUEUE', 5],
    [429, 'ECONCURRENCY', 1]
  ])('sends the request again after a %i %s', (status, code, seconds) => {
    const { calls } = run([
      refused(status, code, { 'retry-after': String(seconds) }),
      ended({ pages: [page('a')] })
    ])
    expect(calls).toEqual([asked(), { slept: seconds }, asked()])
  })

  test('waits when a 503 has no JSON', () => {
    const { calls } = run([
      { status: 503, headers: {}, body: null },
      ended({ pages: [page('a')] })
    ])
    expect(calls).toEqual([asked(), { slept: 30 }, asked()])
  })

  test('can still start the crawl while nothing started it', () => {
    const { calls } = run([
      {
        ...running,
        body: { data: { crawl: { started: false, total: null } } }
      },
      ended({ pages: [page('a')] })
    ])
    expect(calls).toEqual([asked(), { slept: 30 }, asked()])
  })

  test('says that the requests ran out', () => {
    const { lines } = run([ended({ pages: [page('a')], stopped: 'quota' })])
    expect(lines).toContain('Stopped: quota')
  })

  test.each([
    [400, 'EINVALQUERY'],
    [429, 'ERATE'],
    [404, 'ECRAWLNOTFOUND']
  ])('gives up on a %i %s', (status, code) => {
    expect(() => run([refused(status, code)])).toThrow(`raised ${status}`)
  })

  test('gives up on a used up quota that comes without a code', () => {
    const noQuotaLeft = {
      status: 429,
      headers: {},
      body: { message: 'Limit Exceeded' }
    }
    expect(() => run([noQuotaLeft])).toThrow('raised 429')
  })
})
