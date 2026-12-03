import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { ServerLocation } from '@gatsbyjs/reach-router'
import { ThemeProvider } from 'styled-components'
import { beforeEach, describe, expect, test, vi } from 'vitest'
import themeSpec from '../../../../../../src/theme'
import { DownloadActions } from '../../../../../../src/components/pages/video-downloader/result/download-actions'

vi.mock(
  '../../../../../../src/components/pages/video-downloader/result/use-video-download',
  () => ({
    DOWNLOAD_MODE: {
      checking: 'checking',
      buffered: 'buffered',
      direct: 'direct'
    },
    useVideoDownload: () => globalThis.__download
  })
)

const VIDEO = { url: 'https://video.example/a.mp4?x=1', size: 10 }

const render = state => {
  globalThis.__download = {
    isDownloading: false,
    percent: null,
    failed: false,
    download () {},
    trackDirect () {},
    ...state
  }
  return renderToStaticMarkup(
    <ServerLocation url='/tools/video-downloader'>
      <ThemeProvider theme={themeSpec}>
        <DownloadActions
          video={VIDEO}
          filename='clip.webm'
          onStatus={() => {}}
        />
      </ThemeProvider>
    </ServerLocation>
  )
}

const button = html => html.match(/<button[^>]*>[\s\S]*?<\/button>/)?.[0] ?? ''

describe('DownloadActions', () => {
  beforeEach(() => {
    delete globalThis.__download
  })

  test('waits for the check before it can buffer', () => {
    const html = button(render({ mode: 'checking' }))
    expect(html).toContain('disabled')
    expect(html).toContain('Download WEBM')
  })

  test('buffers through a button once the host allows it', () => {
    const html = render({ mode: 'buffered' })
    expect(button(html)).not.toContain('disabled')
    expect(html).not.toContain('download="clip.webm"')
  })

  test('shows progress while buffering', () => {
    expect(button(render({ mode: 'buffered', isDownloading: true }))).toContain(
      'Downloading…'
    )
    const html = button(
      render({ mode: 'buffered', isDownloading: true, percent: 40 })
    )
    expect(html).toContain('Downloading 40%…')
    expect(html).toContain('disabled')
  })

  test('links the file directly when the host blocks buffering', () => {
    const html = render({ mode: 'direct' })
    expect(button(html)).toBe('')
    expect(html).toContain('download="clip.webm"')
    expect(html).toContain('href="https://video.example/a.mp4?x=1"')
    expect(html).toContain('rel="noopener noreferrer"')
    expect(html).toContain('Download WEBM')
  })

  test('always offers to open the file', () => {
    expect(render({ mode: 'buffered' })).toContain('Open the file')
    expect(render({ mode: 'direct' })).toContain('Open the file')
  })
})
