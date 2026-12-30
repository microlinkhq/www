import { execFileSync, spawnSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { describe, expect, test } from 'vitest'

const REPO = path.resolve(import.meta.dirname, '../../..')
const VITEST = path.join(REPO, 'node_modules/vitest/vitest.mjs')
const SETUP = path.join(REPO, 'test/utils/temp-root.js')
const ROOT_NAME = `www-tests-${process.getuid?.() ?? 'user'}`
const RUN_TIMEOUT = 120_000

const runFolders = tmp => fs.readdirSync(path.join(tmp, ROOT_NAME))

const runVitest = (tmp, body) => {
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
  const run = spawnSync(process.execPath, [VITEST, 'run', '--root', fixture], {
    env: { ...process.env, TMPDIR: tmp },
    stdio: 'ignore',
    timeout: RUN_TIMEOUT
  })
  return { ...run, made: fs.readFileSync(made, 'utf8') }
}

const sandbox = () => fs.mkdtempSync(path.join(os.tmpdir(), 'temp-root-'))

describe('temp root', () => {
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
    (_, body, status) => {
      const tmp = sandbox()
      const run = runVitest(tmp, body)
      expect(run.status).toBe(status)
      expect(run.made.startsWith(path.join(tmp, ROOT_NAME))).toBe(true)
      expect(runFolders(tmp)).toEqual([])
    },
    RUN_TIMEOUT
  )

  test(
    'the temp folders of a killed run are removed by the next one',
    () => {
      const tmp = sandbox()
      const killed = runVitest(tmp, "process.kill(process.ppid, 'SIGKILL')")
      expect(killed.signal).toBe('SIGKILL')
      expect(fs.existsSync(killed.made)).toBe(true)
      expect(runVitest(tmp, '').status).toBe(0)
      expect(fs.existsSync(killed.made)).toBe(false)
      expect(runFolders(tmp)).toEqual([])
    },
    RUN_TIMEOUT * 2
  )

  test(
    'a run keeps the folders of running processes and anything it did not make',
    () => {
      const tmp = sandbox()
      const root = path.join(tmp, ROOT_NAME)
      const outside = path.join(tmp, 'outside')
      const kept = [String(process.pid), '1', 'notes'].map(name =>
        path.join(root, name)
      )
      for (const dir of [...kept, outside]) {
        fs.mkdirSync(dir, { recursive: true })
      }
      const run = runVitest(
        tmp,
        `fs.symlinkSync(${JSON.stringify(outside)}, path.join(dir, 'link'))`
      )
      expect(run.status).toBe(0)
      expect([...kept, outside].filter(dir => !fs.existsSync(dir))).toEqual([])
    },
    RUN_TIMEOUT
  )

  test('no test makes a temp folder at a hardcoded path', () => {
    const calls = execFileSync(
      'git',
      ['grep', '--no-color', '--untracked', '-nE', 'mkdtemp', '--', 'test'],
      { cwd: REPO, encoding: 'utf8' }
    )
      .split('\n')
      .filter(line =>
        /mkdtemp(Sync)?\(\s*(path\.)?(join\()?\s*['"`]\//.test(line)
      )
    expect(calls).toEqual([])
  })
})
