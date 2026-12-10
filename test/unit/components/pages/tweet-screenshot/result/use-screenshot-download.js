import { act, createElement } from 'react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import { trackEvent } from 'helpers/gtag'
import {
  DOWNLOAD_EVENT,
  DOWNLOAD_FAILED,
  useScreenshotDownload
} from '../../../../../../src/components/pages/tweet-screenshot/result/use-screenshot-download'
import { createHeadlessRoot } from '../../../../../utils/headless-root'

vi.mock('helpers/tweet-screenshot', async importOriginal => ({
  ...(await importOriginal()),
  downloadScreenshot: (url, filename) =>
    globalThis.__downloadScreenshot(url, filename)
}))

vi.mock('helpers/gtag', () => ({ trackEvent: vi.fn() }))

const URL = 'https://iad.microlink.io/card.png'
const FILENAME = 'nasa-20-dark.png'

describe('useScreenshotDownload', () => {
  let root
  let view
  let pending
  let onStatus

  const Probe = () => {
    view = useScreenshotDownload({ url: URL, filename: FILENAME, onStatus })
    return null
  }

  const mount = () => act(async () => root.render(createElement(Probe)))
  const settle = (how, value) => act(async () => pending[how](value))

  beforeEach(() => {
    onStatus = vi.fn()
    vi.stubGlobal(
      '__downloadScreenshot',
      vi.fn(
        () =>
          new Promise((resolve, reject) => {
            pending = { resolve, reject }
          })
      )
    )
    root = createHeadlessRoot()
  })

  afterEach(async () => {
    await act(async () => root.unmount())
    vi.unstubAllGlobals()
    vi.clearAllMocks()
  })

  test('downloads the image under its file name and says it saved', async () => {
    await mount()
    await act(async () => {
      view.download()
    })
    expect(globalThis.__downloadScreenshot).toHaveBeenCalledWith(URL, FILENAME)
    expect(trackEvent).toHaveBeenCalledWith(DOWNLOAD_EVENT)
    expect(view.isDownloading).toBe(true)
    await settle('resolve')
    expect(view.isDownloading).toBe(false)
    expect(view.failed).toBe(false)
    expect(onStatus).toHaveBeenCalledWith(`Saved ${FILENAME}.`)
  })

  test('flags a failed download and clears the flag on the next try', async () => {
    await mount()
    await act(async () => {
      view.download()
    })
    await settle('reject', new Error('404'))
    expect(view.isDownloading).toBe(false)
    expect(view.failed).toBe(true)
    expect(onStatus).toHaveBeenCalledWith(DOWNLOAD_FAILED)
    await act(async () => {
      view.download()
    })
    expect(view.failed).toBe(false)
  })

  test('says nothing once the result is gone', async () => {
    await mount()
    await act(async () => {
      view.download()
    })
    await act(async () => root.unmount())
    await act(async () => pending.resolve())
    expect(onStatus).not.toHaveBeenCalled()
    root = createHeadlessRoot()
  })

  test('says nothing about a failure once the result is gone', async () => {
    await mount()
    await act(async () => {
      view.download()
    })
    await act(async () => root.unmount())
    await act(async () => pending.reject(new Error('404')))
    expect(onStatus).not.toHaveBeenCalled()
    root = createHeadlessRoot()
  })
})
