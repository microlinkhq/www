import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { afterEach, describe, expect, test } from 'vitest'
import { filesIn, walk } from '../../utils/jsx-source'

let root

const treeOf = files => {
  root = fs.mkdtempSync(path.join(os.tmpdir(), 'files-in-'))
  for (const file of files) {
    fs.mkdirSync(path.join(root, path.dirname(file)), { recursive: true })
    fs.writeFileSync(path.join(root, file), '')
  }
  return root
}

const listed = (list, dir) =>
  list(dir)
    .map(file => path.relative(dir, file))
    .sort()

afterEach(() => fs.rmSync(root, { recursive: true, force: true }))

describe('jsx-source', () => {
  const files = [
    'a.js',
    'b.md',
    'deep/c.tsx',
    '.DS_Store',
    '.cache/d.js',
    'node_modules/e.js'
  ]

  test('lists files at any depth, without dot files or node_modules', () => {
    expect(listed(filesIn, treeOf(files))).toEqual([
      'a.js',
      'b.md',
      'deep/c.tsx'
    ])
  })

  test('walks only the script files', () => {
    expect(listed(walk, treeOf(files))).toEqual(['a.js', 'deep/c.tsx'])
  })
})
