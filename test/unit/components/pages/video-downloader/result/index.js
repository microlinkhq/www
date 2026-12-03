import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { ServerLocation } from '@gatsbyjs/reach-router'
import { ThemeProvider } from 'styled-components'
import { describe, expect, test } from 'vitest'
import themeSpec from '../../../../../../src/theme'
import {
  FALLBACK_ASPECT_RATIO,
  VideoResult,
  aspectRatioOf,
  resultStatus
} from '../../../../../../src/components/pages/video-downloader/result'

const VIDEO = {
  url: 'https://video.example/a.mp4',
  type: 'mp4',
  width: 1920,
  height: 1080
}

const render = props =>
  renderToStaticMarkup(
    <ServerLocation url='/tools/video-downloader'>
      <ThemeProvider theme={themeSpec}>
        <VideoResult
          pageUrl='https://x.com/a?b=c'
          onStatus={() => {}}
          {...props}
        />
      </ThemeProvider>
    </ServerLocation>
  )

describe('VideoResult', () => {
  test('plays the video with its poster and title', () => {
    const html = render({
      result: { video: VIDEO, title: 'Starship', image: 'https://img/a.jpg' }
    })
    expect(html).toContain('src="https://video.example/a.mp4"')
    expect(html).toContain('poster="https://img/a.jpg"')
    expect(html).toContain('aria-label="Starship"')
    expect(html).toContain('Download MP4')
  })

  test('names an untitled video and omits a missing poster', () => {
    const html = render({ result: { video: VIDEO, title: null, image: null } })
    expect(html).toContain('aria-label="Video preview"')
    expect(html).not.toContain('poster=')
  })

  test('offers the embed tool for the same page when there is no video', () => {
    const html = render({ result: { video: null, title: 'Reel' } })
    expect(html).toContain('No downloadable video on this page')
    expect(html).toContain('<b>Reel</b> loaded')
    expect(html).toContain(
      'href="/tools/embed-url?url=https%3A%2F%2Fx.com%2Fa%3Fb%3Dc"'
    )
    expect(html).not.toContain('<video')
  })

  test('calls an untitled page "The page"', () => {
    const html = render({ result: { video: null, title: null } })
    expect(html).toMatch(/>The page loaded, but/)
  })
})

describe('aspectRatioOf', () => {
  test('uses the real dimensions', () => {
    expect(aspectRatioOf(VIDEO)).toBe('1920 / 1080')
  })

  test.each([[{ width: 0, height: 1080 }], [{ width: 1920, height: 0 }], [{}]])(
    'falls back when a dimension is missing: %o',
    dimensions => {
      expect(aspectRatioOf(dimensions)).toBe(FALLBACK_ASPECT_RATIO)
    }
  )
})

describe('resultStatus', () => {
  test('announces the video found', () => {
    expect(resultStatus({ video: VIDEO, title: 'Starship' })).toBe(
      'Video found: Starship.'
    )
    expect(resultStatus({ video: VIDEO, title: null })).toBe(
      'Video found: untitled video.'
    )
  })

  test('announces a page without a video', () => {
    expect(resultStatus({ video: null })).toBe(
      'No downloadable video on this page.'
    )
  })

  test('a download announcement replaces it for the same result only', () => {
    const result = { video: VIDEO, title: 'Starship' }
    expect(resultStatus(result, { result, text: 'Saved clip.mp4.' })).toBe(
      'Saved clip.mp4.'
    )
    expect(
      resultStatus(result, { result: { ...result }, text: 'Saved clip.mp4.' })
    ).toBe('Video found: Starship.')
  })
})
