import { act, createElement } from 'react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import {
  DOWNLOAD_MODE,
  useVideoDownload
} from '../../../../../../src/components/pages/video-downloader/result/use-video-download'
import { createHeadlessRoot } from '../../../../../utils/headless-root'

vi.mock('helpers/gtag', () => ({ trackEvent: vi.fn() }))

vi.mock('helpers/video-downloader', () => ({
  canBuffer: (url, options) => globalThis.__video.canBuffer(url, options),
  bufferVideo: (url, options) => globalThis.__video.bufferVideo(url, options)
}))

vi.mock('helpers/save-blob', () => ({
  saveBlob: (blob, filename) => globalThis.__video.saved.push([blob, filename])
}))

const deferred = () => {
  const handlers = {}
  const promise = new Promise((resolve, reject) =>
    Object.assign(handlers, { resolve, reject })
  )
  return { promise, ...handlers }
}

describe('useVideoDownload', () => {
  let root
  let view
  let probes
  let downloads
  let onStatus

  const Probe = ({ url }) => {
    view = useVideoDownload({ url, size: 10, filename: 'clip.mp4', onStatus })
    return null
  }

  const render = url =>
    act(async () => root.render(createElement(Probe, { url })))
  const run = fn => act(async () => fn())
  const start = () =>
    act(async () => {
      view.download()
    })

  beforeEach(() => {
    probes = []
    downloads = []
    onStatus = vi.fn()
    globalThis.__video = {
      saved: [],
      canBuffer: (url, options) => {
        const pending = deferred()
        probes.push({ url, options, ...pending })
        return pending.promise
      },
      bufferVideo: (url, options) => {
        const pending = deferred()
        downloads.push({ url, options, ...pending })
        return pending.promise
      }
    }
    root = createHeadlessRoot()
  })

  afterEach(async () => {
    await act(async () => root.unmount())
    vi.unstubAllGlobals()
    delete globalThis.__video
  })

  const ready = async (url, buffered = true) => {
    await render(url)
    await run(() => probes.at(-1).resolve(buffered))
  }

  test('checks first, then buffers when the host allows it', async () => {
    await render('a')
    expect(view.mode).toBe(DOWNLOAD_MODE.checking)
    expect(probes[0].options.size).toBe(10)
    await run(() => probes[0].resolve(true))
    expect(view.mode).toBe(DOWNLOAD_MODE.buffered)
  })

  test('links the file directly when the host blocks reading it', async () => {
    await ready('a', false)
    expect(view.mode).toBe(DOWNLOAD_MODE.direct)
  })

  test('ignores the answer for a video that is no longer shown', async () => {
    await render('a')
    await render('b')
    expect(probes[0].options.signal.aborted).toBe(true)
    await run(() => probes[0].resolve(false))
    expect(view.mode).toBe(DOWNLOAD_MODE.checking)
    await run(() => probes[1].resolve(true))
    expect(view.mode).toBe(DOWNLOAD_MODE.buffered)
  })

  test('saves the buffered file and reports progress', async () => {
    await ready('a')
    await start()
    expect(view.isDownloading).toBe(true)
    expect(view.percent).toBe(null)

    await run(() => downloads[0].options.onProgress(40))
    expect(view.percent).toBe(40)

    const blob = new Blob(['x'])
    await run(() => downloads[0].resolve(blob))
    expect(globalThis.__video.saved).toEqual([[blob, 'clip.mp4']])
    expect(onStatus).toHaveBeenCalledWith('Saved clip.mp4.')
    expect(view.isDownloading).toBe(false)
    expect(view.failed).toBe(false)
  })

  test('falls back to the direct link when buffering fails', async () => {
    await ready('a')
    await start()
    await run(() => downloads[0].reject(new Error('reset')))
    expect(view.failed).toBe(true)
    expect(view.mode).toBe(DOWNLOAD_MODE.direct)
    expect(view.isDownloading).toBe(false)
    expect(onStatus).toHaveBeenCalledWith(
      'The download stopped. Press Download again to open the file.'
    )
  })

  test('a download for a video no longer shown never saves', async () => {
    await ready('a')
    await start()
    await ready('b')
    expect(downloads[0].options.signal.aborted).toBe(true)
    await run(() => downloads[0].resolve(new Blob(['x'])))
    expect(globalThis.__video.saved).toEqual([])
    expect(onStatus).not.toHaveBeenCalled()
  })

  test('a cancelled download never fails or clears the next one', async () => {
    await ready('a')
    await start()
    await ready('b')
    await start()
    await run(() => downloads[0].reject(new Error('aborted')))
    expect(view.failed).toBe(false)
    expect(view.mode).toBe(DOWNLOAD_MODE.buffered)
    expect(view.isDownloading).toBe(true)
    expect(onStatus).not.toHaveBeenCalled()
  })

  test('a new video clears a failure', async () => {
    await ready('a')
    await start()
    await run(() => downloads[0].reject(new Error('reset')))
    await render('b')
    expect(view.mode).toBe(DOWNLOAD_MODE.checking)
    expect(view.failed).toBe(false)
  })

  test('a new video stops the progress of the old one', async () => {
    await ready('a')
    await start()
    await run(() => downloads[0].options.onProgress(40))
    await render('b')
    expect(view.isDownloading).toBe(false)
    expect(view.percent).toBe(null)
  })
})
