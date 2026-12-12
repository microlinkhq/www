import React from 'react'
import { describe, expect, test, vi } from 'vitest'

import Output from '../../../../../src/components/pages/home/output'
import { renderMarkup } from '../../../../utils/render-markup'

vi.mock('helpers/template', () => ({ template: value => value }))

vi.mock('helpers/demo-links', () => ({
  findDemoLinkByVariations: () => undefined
}))

const render = (vertical, data) =>
  renderMarkup(
    <Output
      req={{
        body: data && { data },
        D: { vertical, fullUrl: 'https://example.com' }
      }}
    />
  )

describe('home output', () => {
  test.each([
    ['screenshot', 'No screenshot in this response.'],
    ['animated', 'No animated screenshot in this response.'],
    ['pdf', 'No PDF in this response.'],
    ['logo', 'No logo in this response.'],
    ['markdown', 'No markdown in this response.'],
    ['html', 'No HTML in this response.'],
    ['text', 'No text in this response.'],
    ['function', 'The function returned no value.'],
    ['video', 'No video found on this page.'],
    ['audio', 'No audio found on this page.']
  ])('%s explains an empty response', (vertical, message) => {
    expect(render(vertical, {})).toContain(message)
    expect(render(vertical)).toContain(message)
  })

  test.each([
    ['screenshot', { screenshot: { url: '/shot.png' } }, '/shot.png'],
    [
      'animated',
      { screenshot: { animated: { url: '/shot.mp4' } } },
      '/shot.mp4'
    ],
    ['pdf', { pdf: { url: '/page.pdf' } }, '/page.pdf'],
    ['logo', { logo: { url: '/logo.png' } }, '/logo.png'],
    ['markdown', { markdown: '# Title' }, '# Title'],
    ['html', { html: 'raw html' }, 'raw html'],
    ['text', { text: 'plain text' }, 'plain text'],
    ['function', { function: { value: 'returned' } }, 'returned'],
    ['video', { video: { url: '/clip.mp4' } }, '/clip.mp4'],
    ['audio', { audio: { url: '/song.mp3' } }, '/song.mp3']
  ])('%s shows its result', (vertical, data, expected) => {
    expect(render(vertical, data)).toContain(expected)
  })

  test('lighthouse embeds the report for that page', () => {
    expect(render('lighthouse', {})).toContain('Lighthouse report')
  })

  test('technologies names what the page uses', () => {
    expect(render('technologies', {})).toContain(
      'No technologies detected on this page.'
    )
    expect(
      render('technologies', {
        insights: { technologies: [{ name: 'React' }] }
      })
    ).toContain('React')
  })

  test('metadata labels every field it was given', () => {
    const html = render('metadata', {
      title: 'Page title',
      description: 'Page description',
      author: 'Ada',
      publisher: 'Example Press',
      date: '2024-01-01',
      lang: 'en',
      url: 'https://example.com/meta',
      image: { url: '/img.png' },
      logo: { url: '/logo.png' }
    })
    for (const label of [
      'title',
      'description',
      'author',
      'publisher',
      'date',
      'lang',
      'url',
      'image',
      'logo'
    ]) {
      expect(html).toContain(`>${label}<`)
    }
  })

  test('search renders its results like any other example, with no banner', () => {
    const html = render('search', { results: [] })
    expect(html).not.toContain('Example results')
    expect(html).not.toContain('free API key')
  })

  test('embed renders the card shell rather than the metadata fields', () => {
    const html = render('embed', { title: 'Embed title' })
    expect(html).toContain('microlink_card')
    expect(html).not.toContain('Embed title')
  })

  test('an unknown vertical falls back to the preview card', () => {
    const data = { title: 'Card title', url: 'https://example.com' }
    expect(render('unknown', data)).toBe(render(undefined, data))
    expect(render('unknown', data)).toContain('Card title')
  })
})
