import { act, createElement } from 'react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import { useZipDownload } from '../../../../src/components/hook/use-zip-download'
import { ZIP_FAILED } from '../../../../src/helpers/zip-files'
import { createHeadlessRoot } from '../../../utils/headless-root'

vi.mock('helpers/zip-files', async importOriginal => ({
  ...(await importOriginal()),
  zipFiles: files => globalThis.__zipFiles(files)
}))

const FILES = [{ url: 'one' }, { url: 'two' }]

describe('useZipDownload', () => {
  let root
  let view
  let pending
  let saved

  const Probe = () => {
    view = useZipDownload('files.zip')
    return null
  }

  const start = () =>
    act(async () => {
      view.downloadZip(FILES)
    })
  const settle = (index, how, value) =>
    act(async () => pending[index][how](value))

  beforeEach(async () => {
    pending = []
    saved = []
    vi.stubGlobal(
      '__zipFiles',
      () => new Promise((resolve, reject) => pending.push({ resolve, reject }))
    )
    vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:zip')
    vi.spyOn(URL, 'revokeObjectURL').mockReturnValue()
    root = createHeadlessRoot({
      document: {
        body: { appendChild () {} },
        createElement: () => ({
          click () {
            saved.push(this.download)
          },
          remove () {}
        })
      }
    })
    await act(async () => root.render(createElement(Probe)))
  })

  afterEach(async () => {
    await act(async () => root.unmount())
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  test('does nothing when there are no files', async () => {
    await act(async () => view.downloadZip([]))
    expect(pending).toEqual([])
    expect(saved).toEqual([])
    expect(view).toMatchObject({ isZipping: false, zipError: '' })
  })

  test('saves the ZIP without an error when every file downloads', async () => {
    await start()
    expect(view.isZipping).toBe(true)
    await settle(0, 'resolve', { blob: {}, failed: 0 })
    expect(saved).toEqual(['files.zip'])
    expect(view).toMatchObject({ isZipping: false, zipError: '' })
  })

  test('saves the rest and says what is missing', async () => {
    await start()
    await settle(0, 'resolve', { blob: {}, failed: 1 })
    expect(saved).toEqual(['files.zip'])
    expect(view.zipError).toMatch(/^1 of 2 files/)
  })

  test('saves nothing when every file fails, then recovers on retry', async () => {
    await start()
    await settle(0, 'resolve', { blob: null, failed: 2 })
    expect(saved).toEqual([])
    expect(view.zipError).toMatch(/any of the 2 files/)

    await start()
    expect(view).toMatchObject({ isZipping: true, zipError: '' })
    await settle(1, 'resolve', { blob: {}, failed: 0 })
    expect(saved).toEqual(['files.zip'])
    expect(view.zipError).toBe('')
  })

  test('says so when the ZIP cannot be created', async () => {
    await start()
    await settle(0, 'reject', new Error('out of memory'))
    expect(saved).toEqual([])
    expect(view).toMatchObject({ isZipping: false, zipError: ZIP_FAILED })
  })

  test('an older ZIP still downloads but leaves the newer one status alone', async () => {
    await start()
    await start()
    await settle(0, 'resolve', { blob: {}, failed: 1 })
    expect(saved).toEqual(['files.zip'])
    expect(view).toMatchObject({ isZipping: true, zipError: '' })
    await settle(1, 'resolve', { blob: {}, failed: 0 })
    expect(view).toMatchObject({ isZipping: false, zipError: '' })
  })

  test('a ZIP that fails after its status was cleared shows nothing', async () => {
    await start()
    await act(async () => view.clearZipStatus())
    expect(view.isZipping).toBe(false)
    await settle(0, 'reject', new Error('late'))
    expect(view).toMatchObject({ isZipping: false, zipError: '' })
  })
})
