import { execFileSync } from 'node:child_process'
import { describe, expect, test } from 'vitest'

import created from '../../../data/git-timestamps-created.json'
import modified from '../../../data/git-timestamps-modified.json'
import { getPageDates } from '../../../src/helpers/git/date.js'

const STAMPED_DIRS = ['src/pages', 'src/content']

const trackedFiles = () =>
  execFileSync('git', ['ls-files', '-z', ...STAMPED_DIRS], {
    cwd: process.cwd(),
    encoding: 'utf8'
  })
    .split('\0')
    .filter(Boolean)

const toPathname = file =>
  file
    .replace(/^src\/(pages|content)/, '')
    .replace(/\.(js|mdx?)$/, '')
    .replace(/\/index$/, '') || '/'

const reportedDate = file => getPageDates(toPathname(file))?.modifiedDate

const isErrorPage = file => toPathname(file) === '/404'

describe('git timestamps', () => {
  test('stamp every tracked page and content file', () => {
    const files = trackedFiles()
    expect(files.length).toBeGreaterThan(0)
    expect(files.filter(file => !created[file])).toEqual([])
    expect(files.filter(file => !modified[file])).toEqual([])
  })

  test('every page reports the date of its own file, not of a deleted one', () => {
    const files = trackedFiles().filter(file => !isErrorPage(file))
    expect(files.length).toBeGreaterThan(0)
    expect(files.filter(file => reportedDate(file) !== modified[file])).toEqual(
      []
    )
  })
})
