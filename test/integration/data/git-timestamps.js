import { execFileSync } from 'node:child_process'
import { describe, expect, test } from 'vitest'

import created from '../../../data/git-timestamps-created.json'
import modified from '../../../data/git-timestamps-modified.json'

const STAMPED_DIRS = ['src/pages', 'src/content']

const trackedFiles = () =>
  execFileSync('git', ['ls-files', '-z', ...STAMPED_DIRS], {
    cwd: process.cwd(),
    encoding: 'utf8'
  })
    .split('\0')
    .filter(Boolean)

describe('git timestamps', () => {
  test('stamp every tracked page and content file', () => {
    const files = trackedFiles()
    expect(files.length).toBeGreaterThan(0)
    expect(files.filter(file => !created[file])).toEqual([])
    expect(files.filter(file => !modified[file])).toEqual([])
  })
})
