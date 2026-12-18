import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { ThemeProvider } from 'styled-components'
import { describe, expect, test, vi } from 'vitest'

import theme from '../../../../../../src/theme'
import SAVED_VIDEO from '../../../../../../src/components/pages/media/hero/saved-video.json'
import SAVED_AUDIO from '../../../../../../src/components/pages/media/hero/saved-audio.json'

vi.mock('components/patterns/ApiError/ErrorModal', () => ({
  ErrorModal: ({ error }) => `modal:${error.message}`
}))
vi.mock('components/patterns/BrowserToolbar/BrowserDetails', () => ({
  BrowserDetails: () => null
}))
vi.mock('components/hook/use-error-modal-focus', () => ({
  useErrorModalFocus: () => {}
}))
vi.mock('components/hook/use-clipboard', () => ({
  useClipboard: () => [() => null, () => {}]
}))

const { Viewport } = await import(
  '../../../../../../src/components/pages/media/hero/viewport'
)

const { MediaHeading } = await import(
  '../../../../../../src/components/pages/media/hero/media-card'
)

const render = props =>
  renderToStaticMarkup(
    createElement(
      ThemeProvider,
      { theme },
      createElement(Viewport, {
        result: SAVED_VIDEO,
        kinds: ['video', 'audio'],
        details: {},
        ...props
      })
    )
  )

const heading = result =>
  renderToStaticMarkup(createElement(MediaHeading, { result }))

const count = (html, text) => html.split(text).length - 1

describe('media viewport', () => {
  test('plays a video with its artwork, url and details', () => {
    const html = render()
    expect(html).toContain(`poster="${SAVED_VIDEO.image.url}"`)
    expect(html).toContain(SAVED_VIDEO.video.url)
    expect(html).toContain('video.url')
    expect(html).toContain('21.2 MB')
    expect(html).not.toContain('<audio')
  })

  test('the saved video reaches no third party before the visitor presses play', () => {
    const html = render()
    expect(html).toMatch(/<video[^>]*preload="none"/)
    expect(html).toMatch(/<video[^>]*poster="https:\/\/cdn\.microlink\.io\//)
  })

  test('a video without artwork preloads its first frame', () => {
    const result = { video: SAVED_VIDEO.video }
    expect(render({ result })).toMatch(/<video[^>]*preload="metadata"/)
  })

  test('an audio file waits for play before it loads', () => {
    expect(render({ result: SAVED_AUDIO })).toMatch(/<audio[^>]*preload="none"/)
  })

  test('plays one audio file once, naming both fields', () => {
    const html = render({ result: SAVED_AUDIO })
    expect(count(html, '<audio')).toBe(1)
    expect(html).toContain('video.url, audio.url')
    expect(html).toMatch(/<img[^>]*src="https:\/\/snap\.fly\.dev/)
    expect(html).not.toContain('<video')
  })

  test('has no artwork without an image', () => {
    expect(render({ result: { ...SAVED_AUDIO, image: null } })).not.toContain(
      '<img'
    )
  })

  test('heads the card with the source once and the title', () => {
    const result = { ...SAVED_VIDEO, publisher: 'Same', author: 'Same' }
    expect(render({ result })).toContain('>Same<')
    expect(render({ result: { video: SAVED_VIDEO.video } })).not.toContain(
      '<h3'
    )
  })

  test('shows a heading only for what the page has', () => {
    const { video, title, publisher } = SAVED_VIDEO
    expect(render()).toMatch(/<h3[^>]*>SpaceX \(@SpaceX\) on X<\/h3>/)
    expect(render({ result: { video, publisher } })).not.toContain('<h3')
    expect(render({ result: { video, title } })).not.toContain('<p')
    expect(heading({ video })).toBe('')
  })

  test('asks for a kind when both are off', () => {
    const html = render({ kinds: [] })
    expect(html).toContain('Turn on video or audio')
    expect(html).not.toContain('<video')
  })

  test('says so when the page has no media, once loaded', () => {
    const result = { url: 'https://a.com' }
    expect(render({ result })).toContain('No playable video or audio')
    expect(render({ result, isLoading: true })).not.toContain(
      'No playable video or audio'
    )
  })

  test('shows the error modal only with an error', () => {
    expect(render()).not.toContain('modal:')
    expect(render({ error: { message: 'boom' } })).toContain('modal:boom')
  })
})
