import React from 'react'
import { afterEach, describe, expect, test, vi } from 'vitest'

import { renderMarkup } from '../../../../../utils/render-markup'
import {
  ScreenshotResult,
  displaySize,
  resultStatus
} from '../../../../../../src/components/pages/tweet-screenshot/result'
import { DOWNLOAD_FAILED } from '../../../../../../src/components/pages/tweet-screenshot/result/use-screenshot-download'

vi.mock(
  '../../../../../../src/components/pages/tweet-screenshot/result/use-screenshot-download',
  async importOriginal => ({
    ...(await importOriginal()),
    useScreenshotDownload: () => ({
      isDownloading: false,
      failed: false,
      download () {},
      ...globalThis.__download
    })
  })
)

const IMAGE = 'https://iad.microlink.io/card.png'
const FOUND = {
  found: true,
  id: '20',
  theme: 'dark',
  image: IMAGE,
  name: 'NASA',
  handle: '@NASA',
  width: 1096,
  height: 446
}

describe('resultStatus', () => {
  test('announces a named post, an unnamed post, and a deleted post', () => {
    expect(resultStatus(FOUND)).toBe('Screenshot ready: post by NASA.')
    expect(resultStatus({ ...FOUND, name: null })).toBe('Screenshot ready.')
    expect(resultStatus({ ...FOUND, found: false })).toBe(
      'This post is deleted or does not exist.'
    )
  })

  test('keeps a download announcement only for the same result', () => {
    const text = 'Saved nasa-20-dark.png.'
    expect(resultStatus(FOUND, { result: FOUND, text })).toBe(text)
    expect(resultStatus(FOUND, { result: { ...FOUND }, text })).toBe(
      'Screenshot ready: post by NASA.'
    )
  })
})

describe('displaySize', () => {
  test('halves a measured card and skips a card with no pixels', () => {
    expect(displaySize(FOUND)).toEqual({ width: 548, height: 223 })
    expect(displaySize({ width: 0, height: 446 })).toEqual({})
    expect(displaySize({ width: 1096, height: 0 })).toEqual({})
    expect(displaySize({})).toEqual({})
  })
})

describe('ScreenshotResult', () => {
  const renderFound = () =>
    renderMarkup(
      <ScreenshotResult
        result={FOUND}
        postUrl='https://x.com/NASA/status/20'
        onStatus={() => {}}
      />
    )
  const downloadButton = html => html.match(/<button[^>]*>/)[0]

  afterEach(() => {
    delete globalThis.__download
  })

  test('keeps the download button ready and quiet before a download', () => {
    const html = renderFound()
    expect(downloadButton(html)).not.toMatch(/disabled|aria-busy="true"/)
    expect(html).not.toContain(DOWNLOAD_FAILED)
  })

  test('busies and disables the download button while it downloads', () => {
    globalThis.__download = { isDownloading: true }
    const button = downloadButton(renderFound())
    expect(button).toContain('disabled')
    expect(button).toContain('aria-busy="true"')
  })

  test('tells how to save the image when the download failed', () => {
    globalThis.__download = { failed: true }
    expect(renderFound()).toContain(DOWNLOAD_FAILED)
  })

  test('shows the capture and the download for a live post', () => {
    const html = renderMarkup(
      <ScreenshotResult
        result={FOUND}
        postUrl='https://x.com/NASA/status/20'
        onStatus={() => {}}
      />
    )
    expect(html).toContain(`src="${IMAGE}"`)
    expect(html).toContain('Download PNG')
    expect(html).toContain('Screenshot of a post by NASA (@NASA) on X')
  })

  test('says the post is gone when the capture is the blank viewport', () => {
    const html = renderMarkup(
      <ScreenshotResult
        result={{ ...FOUND, found: false }}
        postUrl='https://x.com/NASA/status/20'
        onStatus={() => {}}
      />
    )
    expect(html).toContain('This post is deleted or does not exist')
    expect(html).toContain('href="https://x.com/NASA/status/20"')
    expect(html).not.toContain('Download PNG')
  })
})
