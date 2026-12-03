import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import { forgetAccount } from '../../../src/helpers/dashboard-account'
import {
  DEFAULT_CONTENT_TYPE,
  MAX_BUFFERED_BYTES,
  MAX_FILENAME_LENGTH,
  REVOKE_DELAY_MS,
  VideoTooBigError,
  bufferVideo,
  canBuffer,
  fetchVideo,
  saveBlob,
  toVideoResult,
  videoFilename
} from '../../../src/helpers/video-downloader'

const VIDEO = {
  url: 'https://video.twimg.com/ext_tw_video/1/pu/vid/avc1/1920x1080/a.mp4',
  type: 'mp4',
  size: 21193311,
  duration: 114,
  width: 1920,
  height: 1080,
  size_pretty: '21.2 MB'
}

const streamOf = chunks =>
  new ReadableStream({
    start (controller) {
      chunks.forEach(chunk => controller.enqueue(chunk))
      controller.close()
    }
  })

describe('toVideoResult', () => {
  test('keeps the video and the page facts', () => {
    expect(
      toVideoResult({
        video: VIDEO,
        title: 'Starship',
        image: { url: 'https://pbs.twimg.com/a.jpg' }
      })
    ).toEqual({
      video: VIDEO,
      title: 'Starship',
      image: 'https://pbs.twimg.com/a.jpg'
    })
  })

  test('a page without a playable file has no video', () => {
    expect(toVideoResult({ video: null, title: 'Instagram' }).video).toBe(null)
    expect(toVideoResult({ video: { type: 'mp4' } }).video).toBe(null)
    expect(toVideoResult(undefined)).toEqual({
      video: null,
      title: null,
      image: null
    })
  })
})

describe('fetchVideo', () => {
  let fetchMock

  beforeEach(() => {
    forgetAccount()
    fetchMock = vi.fn(
      async () =>
        new Response(
          JSON.stringify({
            status: 'success',
            data: { title: 'Starship', video: VIDEO }
          }),
          { headers: { 'content-type': 'application/json' } }
        )
    )
    vi.stubGlobal('fetch', fetchMock)
  })

  afterEach(() => {
    forgetAccount()
    vi.unstubAllGlobals()
  })

  test('asks the API for the video of the page', async () => {
    const result = await fetchVideo('https://x.com/SpaceX/status/1')

    const [[input]] = fetchMock.mock.calls
    const sent = new URL(input?.url ?? input)
    expect(sent.hostname).toBe('api.microlink.io')
    expect(sent.searchParams.get('url')).toBe('https://x.com/SpaceX/status/1')
    expect(sent.searchParams.get('video')).toBe('true')
    expect(result.video).toEqual(VIDEO)
    expect(result.title).toBe('Starship')
  })
})

describe('videoFilename', () => {
  test('names the file after the title', () => {
    expect(videoFilename({ title: 'SpaceX (@SpaceX) on X', type: 'mp4' })).toBe(
      'spacex-spacex-on-x.mp4'
    )
  })

  test('keeps letters from any script', () => {
    expect(videoFilename({ title: 'PSY - 강남스타일 M/V', type: 'mp4' })).toBe(
      'psy-강남스타일-m-v.mp4'
    )
  })

  test('keeps combining marks, so Devanagari and Thai stay readable', () => {
    expect(videoFilename({ title: 'नमस्ते दुनिया' })).toBe('नमस्ते-दुनिया.mp4')
    expect(videoFilename({ title: 'สวัสดีครับ' })).toBe('สวัสดีครับ.mp4')
  })

  test('never cuts an emoji or astral character in half', () => {
    const name = videoFilename({ title: `${'a'.repeat(79)}𠀀𠀀` })
    expect(name).toBe(`${'a'.repeat(79)}𠀀.mp4`)
    expect(name.isWellFormed()).toBe(true)
  })

  test('falls back when the title has nothing usable', () => {
    expect(videoFilename({ title: '' })).toBe('video.mp4')
    expect(videoFilename({ title: '!!! ???' })).toBe('video.mp4')
    expect(videoFilename()).toBe('video.mp4')
  })

  test('keeps a real extension and ignores anything else', () => {
    expect(videoFilename({ title: 'clip', type: 'webm' })).toBe('clip.webm')
    expect(videoFilename({ title: 'clip', type: '../x' })).toBe('clip.mp4')
    expect(videoFilename({ title: 'clip', type: null })).toBe('clip.mp4')
  })

  test('caps the length without a trailing dash', () => {
    const name = videoFilename({
      title: `${'a'.repeat(79)} b c d`,
      type: 'mp4'
    })
    expect(name.length).toBeLessThanOrEqual(MAX_FILENAME_LENGTH + '.mp4'.length)
    expect(name).not.toMatch(/-\.mp4$/)
  })
})

describe('canBuffer', () => {
  test('never probes a file too big to hold in memory', async () => {
    const fetcher = vi.fn()
    expect(
      await canBuffer(VIDEO.url, { size: MAX_BUFFERED_BYTES + 1, fetcher })
    ).toBe(false)
    expect(fetcher).not.toHaveBeenCalled()
  })

  test('probes a file exactly at the cap', async () => {
    const fetcher = vi.fn(
      async () =>
        new Response('x', {
          headers: { 'content-length': String(MAX_BUFFERED_BYTES) }
        })
    )
    expect(
      await canBuffer(VIDEO.url, { size: MAX_BUFFERED_BYTES, fetcher })
    ).toBe(true)
    expect(fetcher).toHaveBeenCalledOnce()
  })

  test('is true when the host lets the page read the file, then stops', async () => {
    let signal
    const fetcher = vi.fn(async (url, init) => {
      signal = init.signal
      return new Response('x', { status: 200 })
    })
    expect(await canBuffer(VIDEO.url, { size: VIDEO.size, fetcher })).toBe(true)
    expect(signal.aborted).toBe(true)
    expect(fetcher.mock.calls[0][1].referrerPolicy).toBe('no-referrer')
  })

  test('is false when the host blocks cross-origin reads', async () => {
    const fetcher = vi.fn(async () => {
      throw new TypeError('Failed to fetch')
    })
    expect(await canBuffer(VIDEO.url, { fetcher })).toBe(false)
  })

  test('is false when the host reports a file over the cap', async () => {
    const fetcher = vi.fn(
      async () =>
        new Response('x', {
          headers: { 'content-length': String(MAX_BUFFERED_BYTES + 1) }
        })
    )
    expect(await canBuffer(VIDEO.url, { fetcher })).toBe(false)
  })

  test('gives up on a host that never answers', async () => {
    const fetcher = vi.fn(
      (url, { signal }) =>
        new Promise((resolve, reject) =>
          signal.addEventListener('abort', () => reject(signal.reason))
        )
    )
    expect(await canBuffer(VIDEO.url, { fetcher, timeoutMs: 10 })).toBe(false)
  })

  test('stops probing when the caller aborts', async () => {
    const caller = new AbortController()
    let probe
    const fetcher = vi.fn(
      (url, { signal }) =>
        new Promise((resolve, reject) => {
          probe = signal
          signal.addEventListener('abort', () => reject(signal.reason))
        })
    )
    const pending = canBuffer(VIDEO.url, { fetcher, signal: caller.signal })
    caller.abort()
    expect(await pending).toBe(false)
    expect(probe.aborted).toBe(true)
  })

  test('is false when the host refuses the request', async () => {
    const fetcher = vi.fn(async () => new Response('', { status: 403 }))
    expect(await canBuffer(VIDEO.url, { fetcher })).toBe(false)
  })
})

describe('bufferVideo', () => {
  test('reports progress up to the whole file', async () => {
    const fetcher = vi.fn(
      async () =>
        new Response(streamOf([new Uint8Array(3), new Uint8Array(1)]), {
          headers: { 'content-length': '4', 'content-type': 'video/mp4' }
        })
    )
    const onProgress = vi.fn()

    const blob = await bufferVideo(VIDEO.url, { fetcher, onProgress })

    expect(blob.size).toBe(4)
    expect(blob.type).toBe('video/mp4')
    expect(onProgress.mock.calls.map(([value]) => value)).toEqual([75, 100])
  })

  test('reports each whole percent once, not every chunk', async () => {
    const chunks = Array.from({ length: 1000 }, () => new Uint8Array(1))
    const fetcher = vi.fn(
      async () =>
        new Response(streamOf(chunks), {
          headers: { 'content-length': '1000' }
        })
    )
    const onProgress = vi.fn()

    await bufferVideo(VIDEO.url, { fetcher, onProgress })

    const reported = onProgress.mock.calls.map(([value]) => value)
    expect(reported).toEqual(Array.from({ length: 101 }, (_, index) => index))
  })

  test('reports no percent when the size is unknown', async () => {
    const fetcher = vi.fn(
      async () => new Response(streamOf([new Uint8Array(2)]))
    )
    const onProgress = vi.fn()

    await bufferVideo(VIDEO.url, { fetcher, onProgress })

    expect(onProgress).not.toHaveBeenCalled()
  })

  test('types the file as MP4 when the host sends no content type', async () => {
    const fetcher = vi.fn(
      async () => new Response(new Blob([new Uint8Array(2)]))
    )

    const blob = await bufferVideo(VIDEO.url, { fetcher })

    expect(blob.type).toBe(DEFAULT_CONTENT_TYPE)
  })

  test('never reports past 100% when the file outgrows its stated size', async () => {
    const fetcher = vi.fn(
      async () => new Response(streamOf([new Uint8Array(2), new Uint8Array(4)]))
    )
    const onProgress = vi.fn()

    await bufferVideo(VIDEO.url, { size: 4, fetcher, onProgress })

    expect(onProgress.mock.calls.map(([value]) => value)).toEqual([50, 100])
  })

  test('buffers a file exactly at the cap', async () => {
    const fetcher = vi.fn(
      async () =>
        new Response(streamOf([]), {
          headers: { 'content-length': String(MAX_BUFFERED_BYTES) }
        })
    )
    await expect(bufferVideo(VIDEO.url, { fetcher })).resolves.toBeInstanceOf(
      Blob
    )
  })

  test('refuses a file the host says is over the cap', async () => {
    const fetcher = vi.fn(
      async () =>
        new Response(streamOf([]), {
          headers: { 'content-length': String(MAX_BUFFERED_BYTES + 1) }
        })
    )
    await expect(bufferVideo(VIDEO.url, { fetcher })).rejects.toBeInstanceOf(
      VideoTooBigError
    )
  })

  test('stops reading a file of unknown size once it passes the cap', async () => {
    let pulls = 0
    const chunk = new Uint8Array(64 * 1024 * 1024)
    const stream = new ReadableStream({
      pull (controller) {
        pulls++
        controller.enqueue(chunk)
      }
    })
    const fetcher = vi.fn(async () => new Response(stream))

    await expect(bufferVideo(VIDEO.url, { fetcher })).rejects.toBeInstanceOf(
      VideoTooBigError
    )
    expect(pulls * chunk.byteLength).toBeLessThan(MAX_BUFFERED_BYTES * 2)
  })

  test('uses the size from the API when the host sends no length', async () => {
    const fetcher = vi.fn(
      async () => new Response(streamOf([new Uint8Array(2)]))
    )
    const onProgress = vi.fn()

    await bufferVideo(VIDEO.url, { size: 4, fetcher, onProgress })

    expect(onProgress).toHaveBeenCalledWith(50)
  })

  test('fails on an error answer instead of saving it as a video', async () => {
    const fetcher = vi.fn(async () => new Response('denied', { status: 403 }))
    await expect(bufferVideo(VIDEO.url, { fetcher })).rejects.toThrow('403')
  })

  const cancellableBody = () => {
    const body = { cancelled: false }
    body.stream = new ReadableStream({
      cancel () {
        body.cancelled = true
      }
    })
    return body
  }

  test('stops the transfer of an error answer', async () => {
    const body = cancellableBody()
    const fetcher = vi.fn(
      async () => new Response(body.stream, { status: 403 })
    )
    await expect(bufferVideo(VIDEO.url, { fetcher })).rejects.toThrow('403')
    expect(body.cancelled).toBe(true)
  })

  test('stops the transfer of a file the host says is over the cap', async () => {
    const body = cancellableBody()
    const fetcher = vi.fn(
      async () =>
        new Response(body.stream, {
          headers: { 'content-length': String(MAX_BUFFERED_BYTES + 1) }
        })
    )
    await expect(bufferVideo(VIDEO.url, { fetcher })).rejects.toBeInstanceOf(
      VideoTooBigError
    )
    expect(body.cancelled).toBe(true)
  })

  test('sends no referrer, since video hosts block hotlinking by Referer', async () => {
    const controller = new AbortController()
    const fetcher = vi.fn(async () => new Response(streamOf([])))
    await bufferVideo(VIDEO.url, { fetcher, signal: controller.signal })
    expect(fetcher).toHaveBeenCalledWith(VIDEO.url, {
      referrerPolicy: 'no-referrer',
      signal: controller.signal
    })
  })
})

describe('saveBlob', () => {
  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  test('clicks an attached download link named after the file, then frees the blob', () => {
    vi.useFakeTimers()
    const clicked = []
    const attached = new Set()
    vi.stubGlobal('document', {
      body: { appendChild: node => attached.add(node) },
      createElement: () => ({
        click () {
          clicked.push({
            href: this.href,
            download: this.download,
            attached: attached.has(this)
          })
        },
        remove () {
          attached.delete(this)
        }
      })
    })
    vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:video')
    const revoke = vi.spyOn(URL, 'revokeObjectURL').mockReturnValue()

    saveBlob(new Blob(['x']), 'clip.mp4')

    expect(clicked).toEqual([
      { href: 'blob:video', download: 'clip.mp4', attached: true }
    ])
    expect(attached.size).toBe(0)
    vi.advanceTimersByTime(REVOKE_DELAY_MS - 1)
    expect(revoke).not.toHaveBeenCalled()
    vi.advanceTimersByTime(1)
    expect(revoke).toHaveBeenCalledWith('blob:video')
  })
})
