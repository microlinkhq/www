import React from 'react'
import { describe, expect, test, vi } from 'vitest'

import Output, {
  mediaSources,
  mediaTileKey
} from '../../../../../src/components/pages/home/output'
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
    ['brand', 'No brand in this response.'],
    ['markdown', 'No markdown in this response.'],
    ['html', 'No HTML in this response.'],
    ['text', 'No text in this response.'],
    ['function', 'The function returned no value.'],
    ['video', 'No video found on this page.'],
    ['audio', 'No audio found on this page.'],
    ['extract', 'No data matched these rules.'],
    ['sitemap', 'No URLs in this sitemap.']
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
    ['brand', { brand: { logo: { icon: { url: '/icon.png' } } } }, '/icon.png'],
    ['markdown', { markdown: '# Title' }, '# Title'],
    ['html', { html: 'raw html' }, 'raw html'],
    ['text', { text: 'plain text' }, 'plain text'],
    ['function', { function: { value: 'returned' } }, 'returned'],
    ['video', { video: { url: '/clip.mp4' } }, '/clip.mp4'],
    ['audio', { audio: { url: '/song.mp3' } }, '/song.mp3']
  ])('%s shows its result', (vertical, data, expected) => {
    expect(render(vertical, data)).toContain(expected)
  })

  test('the brand panel names the page from the response URL', () => {
    const html = render('brand', {
      brand: {
        logo: { icon: { url: '/icon.png' } },
        typography: { scale: { h1: { size: 48 } } }
      }
    })
    expect(html).toContain('Example')
  })

  test('extract lists every scalar field, title first, and shows image fields', () => {
    const html = render('extract', {
      price: 18.22,
      currency: 'USD',
      url: 'https://www.amazon.com/dp/0735211299',
      title: 'Atomic Habits',
      rating: null,
      image: { url: '/cover.webp', type: 'webp' }
    })
    expect(html).toContain('18.22')
    expect(html).toContain('USD')
    expect(html).toContain('/cover.webp')
    expect(html).not.toContain('rating')
    expect(html.indexOf('Atomic Habits')).toBeLessThan(html.indexOf('18.22'))
    expect(html.indexOf('18.22')).toBeLessThan(html.indexOf('amazon.com/dp'))
  })

  test('a YouTube file signed for the API server shows a poster card, not a dead player', () => {
    const html = render('video', {
      title: 'Never Gonna Give You Up',
      publisher: 'YouTube',
      image: {
        url: 'https://img.youtube.com/vi/dQw4w9WgXcQ/maxresdefault.jpg'
      },
      video: {
        url: 'https://rr5---sn-ajab55-5a.googlevideo.com/videoplayback?ip=1.2.3.4',
        type: 'mp4',
        width: 640,
        height: 360,
        duration: 213,
        size_pretty: '11.8 MB'
      }
    })
    expect(html).not.toContain('<video')
    expect(html).toContain('maxresdefault.jpg')
    expect(html).toContain('MP4 · 640×360 · 3:33 · 11.8 MB')
    expect(html).toContain('signed for the server that requested it')
  })

  test('a price of zero stays visible, and a non-http url stays text', () => {
    const html = render('extract', {
      title: 'Free sample',
      price: 0,
      url: 'javascript:alert(1)'
    })
    expect(html).toContain('>0<')
    expect(html).toContain('javascript:alert(1)')
    expect(html).not.toContain('href="javascript:')
  })

  test('extract shows false and true instead of an empty panel', () => {
    const html = render('extract', { available: false, featured: true })
    expect(html).toContain('>false<')
    expect(html).toContain('>true<')
    expect(html).not.toContain('No data matched these rules.')
  })

  test('a later image does not reuse the previous tile', () => {
    expect(mediaTileKey('image', 'https://a.example/1.png')).not.toBe(
      mediaTileKey('image', 'https://b.example/2.png')
    )
    expect(mediaTileKey('logo', 'https://a.example/1.png')).not.toBe(
      mediaTileKey('image', 'https://a.example/1.png')
    )
  })

  test('the googlevideo.com host itself shows a poster card, not a player', () => {
    const html = render('video', {
      video: { url: 'https://googlevideo.com/videoplayback' }
    })
    expect(html).not.toContain('<video')
    expect(html).toContain('signed for the server that requested it')
    expect(html).toContain('16 / 9')
  })

  test('a lookalike host still gets the real player', () => {
    const html = render('video', {
      video: { url: 'https://evilgooglevideo.com/clip.mp4' }
    })
    expect(html).toContain('<video')
  })

  test('markdown shows a caption transcript one line per lyric', () => {
    const html = render('markdown', {
      markdown: '♪ First line ♪ ♪ Second line ♪ ♪ Third line ♪ ♪ Fourth line ♪'
    })
    expect(html).toContain('First line\nSecond line\nThird line\nFourth line')
    expect(html).not.toContain('♪')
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

  test('google maps results list each place with its rating, type, price and address', () => {
    const html = render('search', {
      type: 'maps',
      results: [
        {
          title: 'Rosi La Loca',
          address: 'C. de Cádiz, 4, Madrid',
          rating: 4.7,
          ratingCount: 25007,
          type: 'Restaurant',
          price: { level: '€20–40' },
          cid: '1'
        },
        { title: 'Bare place', cid: '2' }
      ]
    })
    expect(html).toContain('Rosi La Loca')
    expect(html).toContain('★ 4.7 · (25,007) · Restaurant · €20–40')
    expect(html).toContain('C. de Cádiz, 4, Madrid')
    expect(html).toContain('Bare place')
  })

  test('each place shows its thumbnail, or its initial when it has none', () => {
    const html = render('search', {
      type: 'maps',
      results: [
        {
          title: 'With photo',
          cid: '1',
          thumbnail: { url: 'https://lh3.googleusercontent.com/grass-cs/abc' }
        },
        { title: 'No photo', cid: '2' }
      ]
    })
    expect(html).toContain(
      'src="https://lh3.googleusercontent.com/grass-cs/abc=w128-h128-k-no"'
    )
    expect(html.match(/<img/g)).toHaveLength(1)
    expect(html).toMatch(/aria-hidden="true"[^>]*>N</)
  })

  test('web search results keep the result cards, each linking to its page', () => {
    const html = render('search', {
      results: [{ title: 'Guide', url: 'https://example.com/guide' }]
    })
    expect(html).toContain('Guide')
    expect(html).toMatch(
      /<a[^>]*href="https:\/\/example\.com\/guide"[^>]*target="_blank"/
    )
    expect(html).not.toContain('★')
  })

  test('a logo that fails to load retries through unavatar, then hides', () => {
    expect(mediaSources('logo', 'https://www.tiktok.com/favicon.ico')).toEqual([
      'https://www.tiktok.com/favicon.ico',
      'https://unavatar.io/domain/www.tiktok.com?fallback=false'
    ])
    expect(mediaSources('image', 'https://cdn.example/a.jpg')).toEqual([
      'https://cdn.example/a.jpg'
    ])
    expect(mediaSources('logo', 'not a url')).toEqual(['not a url'])
  })
})
