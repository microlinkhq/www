import { describe, it, expect, vi, beforeEach } from 'vitest'

const tinyspawn = vi.hoisted(() => vi.fn())
const readFileSync = vi.hoisted(() => vi.fn())

vi.mock('tinyspawn', () => ({ default: tinyspawn }))
vi.mock('node:fs', () => ({ readFileSync }))

const loadGitHelpers = async () => {
  const helpers = await import('../../../src/helpers/git')
  return helpers
}

describe('git helpers', () => {
  beforeEach(() => {
    tinyspawn.mockReset()
    readFileSync.mockReset()
  })

  it('getLastModifiedDate calls git log for filepath', async () => {
    vi.resetModules()
    readFileSync.mockReturnValueOnce(JSON.stringify({}))
    tinyspawn.mockResolvedValueOnce({ stdout: '2024-01-01T00:00:00Z' })

    const { getLastModifiedDate } = await loadGitHelpers()
    const result = await getLastModifiedDate('src/helpers/git/index.js')

    expect(tinyspawn).toHaveBeenCalledWith('git', [
      'log',
      '--max-count=1',
      '--format=%cI',
      '--',
      'src/helpers/git/index.js'
    ])
    expect(result).toBe('2024-01-01T00:00:00.000Z')
  })

  it('getLastModifiedDate uses precomputed timestamps when available', async () => {
    vi.resetModules()
    readFileSync.mockReturnValueOnce(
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
    readFileSync.mockReturnValueOnce(
      JSON.stringify({ 'src/pages/api.js': '2024-01-01T01:00:00+01:00' })
    )

    const { getStampedDate } = await loadGitHelpers()

    expect(getStampedDate(`${process.cwd()}/src/pages/api.js`)).toBe(
      '2024-01-01T01:00:00+01:00'
    )
    expect(getStampedDate('src/pages/unknown.js')).toBeUndefined()
    expect(tinyspawn).not.toHaveBeenCalled()
  })

  it('getStampedDate finds the stamp of a path written with backslashes', async () => {
    vi.resetModules()
    readFileSync.mockReturnValueOnce(
      JSON.stringify({ 'src/pages/api.js': '2024-01-01T00:00:00Z' })
    )

    const { getStampedDate } = await loadGitHelpers()

    expect(getStampedDate('src\\pages\\api.js')).toBe('2024-01-01T00:00:00Z')
  })

  it('reads the timestamps file once', async () => {
    vi.resetModules()
    readFileSync.mockReturnValueOnce(JSON.stringify({}))

    const { getStampedDate } = await loadGitHelpers()
    getStampedDate('src/pages/a.js')
    getStampedDate('src/pages/b.js')

    expect(readFileSync).toHaveBeenCalledTimes(1)
  })

  it('getStampedDate fails when the timestamps file is missing', async () => {
    vi.resetModules()
    readFileSync.mockImplementationOnce(() => {
      throw Object.assign(new Error('ENOENT: no such file'), {
        code: 'ENOENT'
      })
    })

    const { getStampedDate } = await loadGitHelpers()

    expect(() => getStampedDate('src/pages/api.js')).toThrow('ENOENT')
  })

  it('branchName returns current branch', async () => {
    vi.resetModules()
    readFileSync.mockReturnValueOnce(JSON.stringify({}))
    tinyspawn.mockResolvedValueOnce({ stdout: 'main' })

    const { branchName } = await loadGitHelpers()
    const result = await branchName()

    expect(tinyspawn).toHaveBeenCalledWith('git rev-parse --abbrev-ref HEAD')
    expect(result).toBe('main')
  })
})
