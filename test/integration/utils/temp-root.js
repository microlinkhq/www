import { execFileSync, spawn } from 'node:child_process'
import { once } from 'node:events'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { afterEach, describe, expect, onTestFinished, test, vi } from 'vitest'

import setup from '../../utils/temp-root'

const REPO = path.resolve(import.meta.dirname, '../../..')
const VITEST = path.join(REPO, 'node_modules/vitest/vitest.mjs')
const SETUP = path.join(REPO, 'test/utils/temp-root.js')
const ROOT_NAME = `www-tests-${process.getuid()}`
const IS_ROOT = process.getuid() === 0
const RUN_TIMEOUT = 60_000
const TEST_TIMEOUT = RUN_TIMEOUT * 3
const ENDED_PID = '999999999'
const KILL_RUN = "process.kill(process.ppid, 'SIGKILL')"
const HARDCODED_TEMP = /[\s'"`=](\/private|\/var)?\/tmp\b/

const runFolders = tmp => fs.readdirSync(path.join(tmp, ROOT_NAME))

const runVitest = async (tmp, body) => {
  const fixture = fs.mkdtempSync(path.join(os.tmpdir(), 'temp-root-fixture-'))
  const made = path.join(fixture, 'made')
  fs.writeFileSync(
    path.join(fixture, 'vitest.config.mjs'),
    `export default { test: { globals: true, pool: 'forks', include: ['run.test.js'], globalSetup: [${JSON.stringify(
      SETUP
    )}] } }`
  )
  fs.writeFileSync(
    path.join(fixture, 'run.test.js'),
    `
    const fs = require('node:fs')
    const os = require('node:os')
    const path = require('node:path')
    test('makes a temp folder', () => {
      const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'leak-'))
      fs.writeFileSync(path.join(dir, 'file'), '')
      fs.writeFileSync(${JSON.stringify(made)}, dir)
      ${body}
    })
  `
  )
  const run = spawn(process.execPath, [VITEST, 'run', '--root', fixture], {
    env: { ...process.env, TMPDIR: tmp },
    stdio: 'ignore',
    detached: true
  })
  const timer = setTimeout(() => process.kill(-run.pid, 'SIGKILL'), RUN_TIMEOUT)
  const [status, signal] = await once(run, 'exit')
  clearTimeout(timer)
  return { status, signal, made: fs.readFileSync(made, 'utf8') }
}

const sandbox = () => fs.mkdtempSync(path.join(os.tmpdir(), 'temp-root-'))

describe('temp root', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
    vi.restoreAllMocks()
  })

  test('test files see the folder of their run as the system temp folder', () => {
    const own = os.tmpdir()
    expect(path.basename(path.dirname(own))).toBe(ROOT_NAME)
    expect(path.basename(own)).toMatch(/^\d+$/)
  })

  test.each([
    ['passes', '', 0],
    ['fails', "throw new Error('broken')", 1]
  ])(
    'the temp folders of a run that %s are removed',
    async (_, body, status) => {
      const tmp = sandbox()
      const run = await runVitest(tmp, body)
      expect(run.status).toBe(status)
      expect(run.made.startsWith(path.join(tmp, ROOT_NAME))).toBe(true)
      expect(runFolders(tmp)).toEqual([])
    },
    TEST_TIMEOUT
  )

  test(
    'the temp folders of a killed run are removed by the next one',
    async () => {
      const tmp = sandbox()
      const killed = await runVitest(tmp, KILL_RUN)
      expect(killed.signal).toBe('SIGKILL')
      expect(fs.existsSync(killed.made)).toBe(true)
      expect((await runVitest(tmp, '')).status).toBe(0)
      expect(fs.existsSync(killed.made)).toBe(false)
      expect(runFolders(tmp)).toEqual([])
    },
    TEST_TIMEOUT
  )

  test(
    'a run keeps the folders of running processes and anything it did not make',
    async () => {
      const tmp = sandbox()
      const root = path.join(tmp, ROOT_NAME)
      const outside = path.join(tmp, 'outside')
      const kept = [String(process.pid), '1', 'notes', '1st', 'run-1'].map(
        name => path.join(root, name)
      )
      for (const dir of [...kept, outside]) {
        fs.mkdirSync(dir, { recursive: true, mode: 0o700 })
      }
      const run = await runVitest(
        tmp,
        `fs.symlinkSync(${JSON.stringify(outside)}, path.join(dir, 'link'))`
      )
      expect(run.status).toBe(0)
      expect([...kept, outside].filter(dir => !fs.existsSync(dir))).toEqual([])
    },
    TEST_TIMEOUT
  )

  test.skipIf(IS_ROOT)(
    'a folder that cannot be removed is reported and does not stop the run',
    async () => {
      const tmp = sandbox()
      const killed = await runVitest(tmp, KILL_RUN)
      fs.chmodSync(killed.made, 0o500)
      onTestFinished(() => fs.chmodSync(killed.made, 0o700))
      vi.stubEnv('TMPDIR', tmp)
      const stderr = vi.spyOn(process.stderr, 'write').mockReturnValue(true)
      setup()()
      expect(stderr).toHaveBeenCalledExactlyOnceWith(
        expect.stringContaining(path.dirname(killed.made))
      )
      expect(fs.existsSync(killed.made)).toBe(true)
    },
    TEST_TIMEOUT
  )

  test('a run starts empty when it gets the process id of a killed one', () => {
    const tmp = sandbox()
    const own = path.join(tmp, ROOT_NAME, String(process.pid))
    fs.mkdirSync(path.join(own, 'stale'), { recursive: true, mode: 0o700 })
    vi.stubEnv('TMPDIR', tmp)
    const teardown = setup()
    expect(fs.readdirSync(own)).toEqual([])
    teardown()
  })

  test.skipIf(IS_ROOT)(
    'a run starts in a folder of its process id that cannot be removed',
    () => {
      const tmp = sandbox()
      const own = path.join(tmp, ROOT_NAME, String(process.pid))
      const stale = path.join(own, 'stale')
      fs.mkdirSync(path.join(stale, 'file'), { recursive: true, mode: 0o700 })
      fs.chmodSync(stale, 0o500)
      onTestFinished(() => fs.chmodSync(stale, 0o700))
      vi.stubEnv('TMPDIR', tmp)
      vi.spyOn(process.stderr, 'write').mockReturnValue(true)
      const teardown = setup()
      expect(process.env.TMPDIR).toBe(own)
      teardown()
    }
  )

  test('only the user can enter the folder of all runs', () => {
    const tmp = sandbox()
    vi.stubEnv('TMPDIR', tmp)
    setup()()
    const { mode } = fs.statSync(path.join(tmp, ROOT_NAME))
    expect(mode & 0o777).toBe(0o700)
  })

  test('a root that others can only read is used', () => {
    const tmp = sandbox()
    const root = path.join(tmp, ROOT_NAME)
    fs.mkdirSync(root)
    fs.chmodSync(root, 0o755)
    vi.stubEnv('TMPDIR', tmp)
    expect(() => setup()()).not.toThrow()
  })

  test.each([
    [
      'is a link',
      (root, target) => {
        fs.renameSync(root, target)
        fs.symlinkSync(target, root)
      }
    ],
    [
      'belongs to another user',
      () => {
        const uid = process.getuid()
        vi.spyOn(process, 'getuid').mockReturnValue(uid + 1)
      }
    ],
    ['its group can write to', root => fs.chmodSync(root, 0o720)],
    ['everyone can write to', root => fs.chmodSync(root, 0o702)]
  ])('nothing is removed from a root that %s', (_, tamper) => {
    const tmp = sandbox()
    const root = path.join(tmp, ROOT_NAME)
    const own = String(process.pid)
    for (const name of [own, ENDED_PID]) {
      fs.mkdirSync(path.join(root, name), { recursive: true, mode: 0o700 })
    }
    tamper(root, path.join(tmp, 'target'))
    vi.stubEnv('TMPDIR', tmp)
    expect(setup).toThrow(root)
    expect(fs.readdirSync(root).sort()).toEqual([own, ENDED_PID].sort())
  })

  test.each([
    ['set', tmp => ({ TMPDIR: tmp })],
    ['unset', tmp => ({ TMPDIR: undefined, TMP: tmp })]
  ])('a run puts back a TMPDIR that was %s', (_, envFor) => {
    const tmp = sandbox()
    const env = envFor(tmp)
    for (const [name, value] of Object.entries(env)) vi.stubEnv(name, value)
    const teardown = setup()
    expect(process.env.TMPDIR).toBe(
      path.join(tmp, ROOT_NAME, String(process.pid))
    )
    teardown()
    expect(process.env.TMPDIR).toBe(env.TMPDIR)
  })

  test.each([
    "mkdtempSync('",
    'mkdirSync("',
    'writeFile(`',
    'mktemp -d ',
    'TMPDIR=',
    "'/private",
    "'/var"
  ])('%s followed by the system temp folder is hardcoded', before => {
    expect(`${before}/${'tmp'}/x`).toMatch(HARDCODED_TEMP)
  })

  test.each(["'/tmpl/x'", "'./tmp/x'", 'dir/tmp/x'])(
    '%s is not the system temp folder',
    line => {
      expect(line).not.toMatch(HARDCODED_TEMP)
    }
  )

  test('no test names the system temp folder', () => {
    const lines = execFileSync(
      'git',
      ['grep', '--no-color', '--untracked', '-n', 'tmp', '--', 'test'],
      { cwd: REPO, encoding: 'utf8' }
    ).split('\n')
    expect(lines.filter(line => HARDCODED_TEMP.test(line))).toEqual([])
  })
})
