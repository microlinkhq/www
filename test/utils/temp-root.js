import { mkdirSync, readdirSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'

const ROOT_NAME = `www-tests-${process.getuid?.() ?? 'user'}`
const OWNER = /^\d+$/

const isRunning = pid => {
  try {
    return process.kill(pid, 0)
  } catch (error) {
    return error.code === 'EPERM'
  }
}

const remove = dir => {
  try {
    rmSync(dir, { recursive: true, force: true, maxRetries: 3 })
  } catch (error) {
    process.stderr.write(`temp-root: ${error.message}\n`)
  }
}

export default function setup () {
  const previous = process.env.TMPDIR
  const root = path.join(tmpdir(), ROOT_NAME)
  const own = path.join(root, String(process.pid))

  remove(own)
  mkdirSync(own, { recursive: true })
  for (const owner of readdirSync(root)) {
    if (OWNER.test(owner) && !isRunning(Number(owner))) {
      remove(path.join(root, owner))
    }
  }
  process.env.TMPDIR = own

  return () => {
    if (previous === undefined) delete process.env.TMPDIR
    else process.env.TMPDIR = previous
    remove(own)
  }
}
