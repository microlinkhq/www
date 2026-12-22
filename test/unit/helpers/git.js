import { describe, it, expect, vi, beforeEach } from 'vitest'

const tinyspawn = vi.hoisted(() => vi.fn())
const readFile = vi.hoisted(() => vi.fn())

vi.mock('tinyspawn', () => ({ default: tinyspawn }))
vi.mock('node:fs/promises', () => ({ readFile }))

const loadGitHelpers = async () => {
  const helpers = await import('../../../src/helpers/git')
  return helpers
}

describe('git helpers', () => {
  beforeEach(() => {
    tinyspawn.mockReset()
    readFile.mockReset()
  })

  it('getLastModifiedDate calls git log for filepath', async () => {
    vi.resetModules()
    readFile.mockResolvedValueOnce(JSON.stringify({}))
    tinyspawn.mockResolvedValueOnce({ stdout: '2024-01-01T00:00:00Z' })

    const { getLastModifiedDate } = await loadGitHelpers()
    const result = await getLastModifiedDate('src/helpers/git/index.js')

    expect(tinyspawn).toHaveBeenCalledWith(
      'git log --max-count=1 --format=%cI -- src/helpers/git/index.js'
    )
    expect(result).toBe('2024-01-01T00:00:00.000Z')
  })

  it('getLastModifiedDate uses precomputed timestamps when available', async () => {
    vi.resetModules()
    readFile.mockResolvedValueOnce(
      JSON.stringify({
        'src/helpers/git/index.js': '2024-01-01T00:00:00Z'
      })
    )

    const { getLastModifiedDate } = await loadGitHelpers()
    const result = await getLastModifiedDate('src/helpers/git/index.js')

    expect(tinyspawn).not.toHaveBeenCalled()
    expect(result).toBe('2024-01-01T00:00:00.000Z')
  })

  it('getStampedDate reads the raw stamp of an absolute path without git', async () => {
    vi.resetModules()
    readFile.mockResolvedValueOnce(
      JSON.stringify({ 'src/pages/api.js': '2024-01-01T01:00:00+01:00' })
    )

    const { getStampedDate } = await loadGitHelpers()

    expect(await getStampedDate(`${process.cwd()}/src/pages/api.js`)).toBe(
      '2024-01-01T01:00:00+01:00'
    )
    expect(await getStampedDate('src/pages/unknown.js')).toBeUndefined()
    expect(tinyspawn).not.toHaveBeenCalled()
  })

  it('branchName returns current branch', async () => {
    vi.resetModules()
    readFile.mockResolvedValueOnce(JSON.stringify({}))
    tinyspawn.mockResolvedValueOnce({ stdout: 'main' })

    const { branchName } = await loadGitHelpers()
    const result = await branchName()

    expect(tinyspawn).toHaveBeenCalledWith('git rev-parse --abbrev-ref HEAD')
    expect(result).toBe('main')
  })
})
