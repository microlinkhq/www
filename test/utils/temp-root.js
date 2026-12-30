import { lstatSync, mkdirSync, readdirSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'

const ROOT_NAME = `www-tests-${process.getuid()}`
const OWNER = /^\d+$/
const PRIVATE = 0o700
const WRITABLE_BY_OTHERS = 0o022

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

const ensurePrivate = dir => {
  mkdirSync(dir, { recursive: true, mode: PRIVATE })
  const stats = lstatSync(dir)
  if (
    !stats.isDirectory() ||
    stats.uid !== process.getuid() ||
    stats.mode & WRITABLE_BY_OTHERS
  ) {
    throw new Error(
      `temp-root: ${dir} must be a folder that only you can write to. Remove it and run the tests again.`
    )
  }
}

export default function setup () {
  const previous = process.env.TMPDIR
  const root = path.join(tmpdir(), ROOT_NAME)
  const own = path.join(root, String(process.pid))

  ensurePrivate(root)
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
