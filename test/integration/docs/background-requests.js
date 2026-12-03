import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import vm from 'node:vm'
import { expect, test } from 'vitest'

const guide = fs.readFileSync(
  new URL(
    '../../../src/content/docs/guides/common/background-requests.md',
    import.meta.url
  ),
  'utf8'
)

const script = guide.match(/```bash\n([\s\S]*?)```/)[1]

const quote = value => `'${String(value).replaceAll("'", "'\\''")}'`

const run = ({
  statuses,
  header = '',
  body = '{}',
  deadlinePlus = 3600,
  random = 0
}) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'detach-poll-'))
  const poll = script.replace('+ 3600', `+ ${deadlinePlus}`)
  if (deadlinePlus !== 3600 && poll.includes('+ 3600')) {
    throw new Error('the guide deadline was not shortened')
  }
  const wrapper = `cd ${quote(dir)}
unset RANDOM
RANDOM=${quote(random)}
HEADER=${quote(header)}
BODY=${quote(body)}
STATUSES=${quote(statuses)}
now=1000000000
date() { printf '%s\\n' "$now"; }
curl() {
  n=$(cat count 2>/dev/null || echo 0)
  n=$((n + 1))
  printf '%s' "$n" > count
  printf '%s\\n' "$HEADER" > headers.txt
  printf '%s' "$BODY" > response.json
  printf '%s\\n' "$STATUSES" | awk -v n="$n" '{ last = $0 } NR == n { print; found = 1; exit } END { if (!found) print last }'
}
sleep() { printf '%s\\n' "$1" >> sleeps; now=$((now + $1)); }
${poll}`
  const result = spawnSync('bash', ['-c', wrapper], { encoding: 'utf8' })
  const sleepsFile = path.join(dir, 'sleeps')
  const sleeps = fs.existsSync(sleepsFile)
    ? fs.readFileSync(sleepsFile, 'utf8').trim().split('\n')
    : []
  fs.rmSync(dir, { recursive: true })
  return { status: result.status, stdout: result.stdout.trim(), sleeps }
}

test('a zero Retry-After waits 5 seconds, then a 200 ends the poll', () => {
  const result = run({ statuses: '202\n200', header: 'retry-after: 0' })
  expect(result.status).toBe(0)
  expect(result.stdout).toBe('200')
  expect(result.sleeps[0]).toBe('5')
})

test('a curl failure exits non-zero', () => {
  const result = run({ statuses: '000' })
  expect(result.status).toBe(1)
  expect(result.stdout).toBe('000')
})

test('a pending request still running at the deadline exits non-zero', () => {
  const result = run({
    statuses: '202',
    header: 'retry-after: 5',
    deadlinePlus: 1
  })
  expect(result.status).toBe(1)
  expect(result.stdout).toBe('202')
  expect(result.sleeps).toEqual(['5'])
})

test('a 503 that is not EDETACHQUEUE is the final answer', () => {
  const queued = run({
    statuses: '503\n200',
    header: 'retry-after: 5',
    body: '{"code":"EDETACHQUEUE"}'
  })
  expect(queued.status).toBe(0)
  expect(queued.stdout).toBe('200')
  expect(queued.sleeps[0]).toBe('5')

  const final = run({
    statuses: '503',
    header: 'retry-after: 5',
    body: '{"code":"EOTHER"}'
  })
  expect(final.status).toBe(1)
  expect(final.stdout).toBe('503')
  expect(final.sleeps).toEqual([])
})

test('a throttled 429 ECONCURRENCY is sent again, any other 429 ends the poll', () => {
  const throttled = run({
    statuses: '429\n200',
    body: '{"status":"fail","code":"ECONCURRENCY"}'
  })
  expect(throttled.status).toBe(0)
  expect(throttled.stdout).toBe('200')
  expect(throttled.sleeps).toEqual(['5'])

  const fn = run({
    statuses: '429\n200',
    body: '{"status":"fail","code":"ECONCURRENCY","data":{"function":"limit"}}'
  })
  expect(fn.status).toBe(1)
  expect(fn.stdout).toBe('429')
  expect(fn.sleeps).toEqual([])

  const rate = run({ statuses: '429\n200', body: '{"code":"ERATE"}' })
  expect(rate.status).toBe(1)
  expect(rate.stdout).toBe('429')
  expect(rate.sleeps).toEqual([])
})

test('the wait adds up to half of itself at random', () => {
  const result = run({
    statuses: '202\n200',
    header: 'retry-after: 5',
    random: 2
  })
  expect(result.status).toBe(0)
  expect(result.sleeps).toEqual(['7'])
})

test('a Retry-After above 30 seconds waits 30', () => {
  const result = run({ statuses: '202\n200', header: 'retry-after: 100' })
  expect(result.status).toBe(0)
  expect(result.stdout).toBe('200')
  expect(result.sleeps).toEqual(['30'])
})

const jsBody = guide.slice(
  guide.indexOf('const MAX_WAIT_MS'),
  guide.indexOf('const { data }')
)

const pending = retryAfter => ({
  result: {
    status: 'pending',
    response: {
      headers: new Headers({ 'retry-after': String(retryAfter) })
    }
  }
})

const ready = {
  result: {
    status: 'success',
    data: { screenshot: { url: 'https://example.test/shot.png' } }
  }
}

const failed = (code, props = { headers: { 'retry-after': '5' } }) => ({
  error: Object.assign(new Error(code), { code, ...props })
})

const runJs = async ({ steps, deadlineMs = 60 * 60_000, random = 0 }) => {
  let now = 1_000_000_000_000
  const sleeps = []
  const queue = [...steps]
  const source = jsBody.replaceAll('60 * 60_000', String(deadlineMs))
  if (deadlineMs !== 60 * 60_000 && source.includes('60 * 60_000')) {
    throw new Error('the guide deadline was not shortened')
  }
  const mql = async (url, opts) => {
    if (!url || !opts || opts.detach !== true) {
      throw new Error('detach was not set')
    }
    const step = queue.shift()
    if (step.error) throw step.error
    return step.result
  }
  const detached = vm.runInNewContext(`${source}\ndetached`, {
    mql,
    setTimeout: async ms => {
      sleeps.push(ms)
      now += ms
    },
    Date: { now: () => now },
    Object,
    Math: Object.assign(Object.create(Math), { random: () => random }),
    Error,
    Number
  })
  try {
    return {
      result: await detached('https://microlink.io', { apiKey: 'key' }),
      sleeps
    }
  } catch (error) {
    return { error, sleeps }
  }
}

test('mql waits 5 seconds when Retry-After is 0, then returns the result', async () => {
  const { result, sleeps } = await runJs({ steps: [pending(0), ready] })
  expect(result.data.screenshot.url).toBe('https://example.test/shot.png')
  expect(sleeps).toEqual([5000])
})

test('mql retries EDETACHQUEUE and throws any other error', async () => {
  const queued = await runJs({ steps: [failed('EDETACHQUEUE'), ready] })
  expect(queued.result.data.screenshot.url).toBe(
    'https://example.test/shot.png'
  )
  expect(queued.sleeps).toEqual([5000])

  const other = await runJs({ steps: [failed('EOTHER'), ready] })
  expect(other.error.code).toBe('EOTHER')
  expect(other.sleeps).toEqual([])
})

test('mql sends a throttled request again, and throws a function ECONCURRENCY', async () => {
  const throttled = await runJs({
    steps: [failed('ECONCURRENCY', { headers: {} }), ready]
  })
  expect(throttled.result.data.screenshot.url).toBe(
    'https://example.test/shot.png'
  )
  expect(throttled.sleeps).toEqual([5000])

  const noHeaders = await runJs({ steps: [failed('ECONCURRENCY', {}), ready] })
  expect(noHeaders.sleeps).toEqual([5000])

  const fn = await runJs({
    steps: [failed('ECONCURRENCY', { data: { function: 'limit' } }), ready]
  })
  expect(fn.error.code).toBe('ECONCURRENCY')
  expect(fn.sleeps).toEqual([])
})

test('mql adds up to half of the wait at random', async () => {
  const { sleeps } = await runJs({
    steps: [pending(5), pending(5), ready],
    random: 0.5
  })
  expect(sleeps).toEqual([6250, 11718.75])
})

test('mql stops when the request is still pending at the deadline', async () => {
  const { error, sleeps } = await runJs({
    steps: [pending(5), ready],
    deadlineMs: 1
  })
  expect(error.message).toContain('still pending')
  expect(sleeps).toEqual([5000])
})

test('mql caps a Retry-After above 30 seconds at 30', async () => {
  const { sleeps } = await runJs({ steps: [pending(100), ready] })
  expect(sleeps).toEqual([30000])
})

test('every detach page example sets detach', () => {
  const contentDir = path.join(process.cwd(), 'src/content')
  const examples = fs
    .readdirSync(contentDir, { recursive: true })
    .filter(file => String(file).endsWith('.md'))
    .flatMap(file => {
      const full = path.join(contentDir, file)
      const text = fs.readFileSync(full, 'utf8')
      const onDetachPage =
        full.endsWith(`${path.sep}parameters${path.sep}detach.md`) ||
        text.includes('/docs/api/parameters/detach')
      if (!onDetachPage) return []
      return [...text.matchAll(/mqlCode=\{\{([^}]+)\}\}/g)].map(
        match => match[1]
      )
    })
  expect(examples.length).toBeGreaterThan(0)
  expect(examples.filter(props => !props.includes('detach: true'))).toEqual([])
})
