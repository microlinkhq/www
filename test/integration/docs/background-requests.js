import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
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

const run = ({ statuses, header = '', body = '{}', deadlinePlus = 3600 }) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'detach-poll-'))
  const poll = script.replace('+ 3600', `+ ${deadlinePlus}`)
  if (deadlinePlus !== 3600 && poll.includes('+ 3600')) {
    throw new Error('the guide deadline was not shortened')
  }
  const wrapper = `cd ${quote(dir)}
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
  expect(Number(result.sleeps[0])).toBeGreaterThan(0)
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
