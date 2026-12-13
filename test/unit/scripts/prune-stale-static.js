import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { afterEach, describe, expect, test } from 'vitest'

import {
  MANIFEST_NAME,
  pruneStaleStatic
} from '../../../scripts/prune-stale-static'

const dirs = []

const makeSite = files => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'prune-static-'))
  dirs.push(root)
  const staticDir = path.join(root, 'static')
  const publicDir = path.join(root, 'public')
  for (const [file, content] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(root, file)), { recursive: true })
    fs.writeFileSync(path.join(root, file), content)
  }
  fs.mkdirSync(staticDir, { recursive: true })
  return { root, staticDir, publicDir }
}

const exists = (root, file) => fs.existsSync(path.join(root, file))

const deployStatic = ({ staticDir, publicDir }) =>
  fs.cpSync(staticDir, publicDir, { recursive: true })

afterEach(() => {
  for (const dir of dirs.splice(0)) fs.rmSync(dir, { recursive: true })
})

describe('pruneStaleStatic', () => {
  test('removes a file deleted from static/ that the build cache brought back', () => {
    const site = makeSite({
      'static/.well-known/mcp/server-card.json': '{}',
      'static/robots.txt': 'ok'
    })
    pruneStaleStatic(site)
    deployStatic(site)

    fs.rmSync(path.join(site.staticDir, '.well-known/mcp/server-card.json'))
    const pruned = pruneStaleStatic(site)

    expect(pruned).toEqual(['.well-known/mcp/server-card.json'])
    expect(exists(site.root, 'public/.well-known/mcp/server-card.json')).toBe(
      false
    )
    expect(exists(site.root, 'public/robots.txt')).toBe(true)
  })

  test('never touches files the build generated, only ones static/ used to list', () => {
    const site = makeSite({
      'static/robots.txt': 'ok',
      'public/index.html': '<html>',
      'public/page-data/app-data.json': '{}'
    })
    pruneStaleStatic(site)
    const pruned = pruneStaleStatic(site)

    expect(pruned).toEqual([])
    expect(exists(site.root, 'public/index.html')).toBe(true)
    expect(exists(site.root, 'public/page-data/app-data.json')).toBe(true)
  })

  test('writes the list on a build without cache, so the next build can prune', () => {
    const site = makeSite({ 'static/a/b.txt': 'x' })

    expect(pruneStaleStatic(site)).toEqual([])
    expect(
      JSON.parse(
        fs.readFileSync(path.join(site.publicDir, MANIFEST_NAME), 'utf8')
      )
    ).toEqual(['a/b.txt'])
  })

  test('ignores list entries that point outside public/', () => {
    const site = makeSite({ 'static/keep.txt': 'x', 'outside.txt': 'secret' })
    fs.mkdirSync(site.publicDir)
    fs.writeFileSync(
      path.join(site.publicDir, MANIFEST_NAME),
      JSON.stringify(['../outside.txt'])
    )

    pruneStaleStatic(site)

    expect(exists(site.root, 'outside.txt')).toBe(true)
  })
})
