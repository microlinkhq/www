import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { ServerLocation } from '@gatsbyjs/reach-router'
import { ThemeProvider } from 'styled-components'
import { beforeEach, describe, expect, test, vi } from 'vitest'
import themeSpec from '../../../../../../src/theme'
import { Hero } from '../../../../../../src/components/pages/video-downloader/hero'

vi.mock(
  '../../../../../../src/components/pages/video-downloader/hero/use-video-downloader-state',
  () => ({ useVideoDownloaderState: () => globalThis.__hero })
)

const noop = () => {}

const render = state => {
  globalThis.__hero = {
    inputUrl: '',
    inputError: '',
    currentUrl: '',
    result: null,
    error: null,
    isLoading: false,
    handleSubmit: noop,
    handleChange: noop,
    handleKeyDown: noop,
    handleBlur: noop,
    handleExample: noop,
    retry: noop,
    ...state
  }
  return renderToStaticMarkup(
    <ServerLocation url='/tools/video-downloader'>
      <ThemeProvider theme={themeSpec}>
        <Hero />
      </ThemeProvider>
    </ServerLocation>
  )
}

const statusOf = html =>
  html.match(/role="status"[^>]*>([\s\S]*?)<\/div>/)?.[1] ?? null

describe('video downloader hero', () => {
  beforeEach(() => {
    delete globalThis.__hero
  })

  test('starts with the form, the examples and an empty status', () => {
    const html = render()
    expect(html).toContain('Find video')
    expect(html).toContain('Try an example:')
    expect(html).toContain('aria-invalid="false"')
    expect(html).not.toContain('aria-describedby')
    expect(html).not.toContain('role="alert"')
    expect(statusOf(html)).toBe('')
    expect(html).not.toContain('<video')
  })

  test('shows a generic icon until there is a link to brand', () => {
    expect(render()).toContain('lucide-link')
    expect(render()).not.toContain('Logo for')
    expect(render({ inputUrl: '   ' })).not.toContain('Logo for')
  })

  test('brands the field with the logo of the typed link', () => {
    const html = render({ inputUrl: ' x.com/a ' })
    expect(html).toContain('alt="Logo for https://x.com/a"')
    expect(html).not.toContain('lucide-link')
  })

  test('ties an input error to the field', () => {
    const html = render({ inputError: 'Enter a valid URL.' })
    expect(html).toContain('aria-invalid="true"')
    expect(html).toContain('aria-describedby="video-url-error"')
    expect(html).toMatch(
      /id="video-url-error" role="alert"[^>]*>Enter a valid URL\./
    )
  })

  test('shows a request error', () => {
    const html = render({
      error: { code: 'EFAILED', message: 'The page did not load.' }
    })
    expect(html).toContain('The page did not load.')
  })

  test('shows and announces the result', () => {
    const html = render({
      currentUrl: 'x.com/a',
      result: {
        video: { url: 'https://video.example/a.mp4', type: 'mp4' },
        title: 'Starship'
      }
    })
    expect(html).toContain('src="https://video.example/a.mp4"')
    expect(statusOf(html)).toBe('Video found: Starship.')
  })

  test('sends the page url with a protocol to the embed fallback', () => {
    const html = render({
      currentUrl: 'x.com/a',
      result: { video: null, title: null }
    })
    expect(html).toContain(
      'href="/tools/embed-url?url=https%3A%2F%2Fx.com%2Fa"'
    )
  })
})
