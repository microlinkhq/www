import JSZip from 'jszip'
import { afterEach, describe, expect, test, vi } from 'vitest'

import {
  getZipError,
  uniqueNames,
  zipFiles
} from '../../../src/helpers/zip-files'

const FILES = ['one', 'two'].map(name => ({
  url: `https://cdn.example.com/${name}`,
  filename: `${name}.pdf`
}))

const stubFetch = answers =>
  vi.stubGlobal('fetch', async url => answers[url.split('/').pop()]())

const ok = content => () => new Response(content)
const status = code => () => new Response('<h1>Error</h1>', { status: code })
const offline = () => {
  throw new TypeError('offline')
}

const readZip = async blob => {
  const { files } = await JSZip.loadAsync(await blob.arrayBuffer())
  const entries = Object.values(files).map(async file => [
    file.name,
    await file.async('string')
  ])
  return Object.fromEntries(await Promise.all(entries))
}

describe('zipFiles', () => {
  afterEach(() => vi.unstubAllGlobals())

  test('packs every file that downloads', async () => {
    stubFetch({ one: ok('first'), two: ok('second') })
    const { blob, failed } = await zipFiles(FILES)
    expect(failed).toBe(0)
    expect(await readZip(blob)).toEqual({
      'one.pdf': 'first',
      'two.pdf': 'second'
    })
  })

  test.each([
    ['403', status(403)],
    ['404', status(404)],
    ['500', status(500)],
    ['network error', offline]
  ])(
    'leaves out a file that fails with a %s and counts it',
    async (_, fail) => {
      stubFetch({ one: ok('first'), two: fail })
      const { blob, failed } = await zipFiles(FILES)
      expect(failed).toBe(1)
      expect(await readZip(blob)).toEqual({ 'one.pdf': 'first' })
    }
  )

  test('keeps every file when a numbered name is already taken', async () => {
    stubFetch({ one: ok('first'), two: ok('second'), three: ok('third') })
    const names = uniqueNames(['post', 'post', 'post-2'])
    const { blob } = await zipFiles(
      ['one', 'two', 'three'].map((file, index) => ({
        url: `https://cdn.example.com/${file}`,
        filename: names[index]
      }))
    )
    expect(Object.values(await readZip(blob)).sort()).toEqual([
      'first',
      'second',
      'third'
    ])
  })

  test('counts a missing URL as failed without requesting it', async () => {
    const request = vi.fn()
    vi.stubGlobal('fetch', request)
    const files = [{ url: undefined, filename: 'a' }]
    expect(await zipFiles(files)).toEqual({ blob: null, failed: 1 })
    expect(request).not.toHaveBeenCalled()
  })

  test('makes no ZIP when every file fails', async () => {
    stubFetch({ one: status(403), two: offline })
    expect(await zipFiles(FILES)).toEqual({ blob: null, failed: 2 })
  })
})

describe('uniqueNames', () => {
  test('numbers repeated names in order', () => {
    expect(uniqueNames(['a', 'b', 'a', 'a'])).toEqual(['a', 'b', 'a-2', 'a-3'])
  })

  test.each([
    [['post', 'post', 'post-2']],
    [['post-2', 'post', 'post']],
    [['post', 'post-2', 'post', 'post-2', 'post-2-2']]
  ])('never reuses a name that is already taken: %j', names => {
    const unique = uniqueNames(names)
    expect(new Set(unique).size).toBe(names.length)
    names.forEach(name => expect(unique).toContain(name))
  })

  test.each([
    [
      ['AbC', 'abc'],
      ['AbC', 'abc-2']
    ],
    [
      ['Post', 'post', 'POST-2'],
      ['Post', 'post-3', 'POST-2']
    ]
  ])('keeps names apart on systems that ignore case: %j', (names, expected) => {
    expect(uniqueNames(names)).toEqual(expected)
  })
})

describe('getZipError', () => {
  test('is empty when nothing failed', () => {
    expect(getZipError({ failed: 0, total: 3 })).toBe('')
  })

  test('says how many files are missing from the ZIP', () => {
    expect(getZipError({ failed: 1, total: 3 })).toMatch(/^1 of 3 files/)
  })

  test('says there is nothing to download and what to do next', () => {
    expect(getZipError({ failed: 3, total: 3 })).toMatch(
      /any of the 3 files\. Try again/
    )
    expect(getZipError({ failed: 1, total: 1 })).toMatch(/the file\. Try again/)
  })
})
