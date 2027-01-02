import React from 'react'
import { describe, expect, test, vi } from 'vitest'

import { HeroCard } from '../../../../../src/components/pages/embed/PreviewCards'
import Output, {
  PANEL_HEIGHT,
  mediaSources,
  mediaTileKey
} from '../../../../../src/components/pages/home/output'
import StyledOutput from '../../../../../src/components/pages/home/output?css-prop'
import { mountInFakeDom } from '../../../../utils/fake-dom'
import { renderMarkup, textOf } from '../../../../utils/render-markup'
import { styledTree } from '../../../../utils/styled-tree'

vi.mock('helpers/template', () => ({ template: value => value }))

vi.mock('../../../../../src/components/pages/home/brand-output', () =>
  import('../../../../../src/components/pages/home/brand-output?css-prop')
)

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

  test('extract with only media still shows it', () => {
    const html = render('extract', {
      cover: { type: 'png', url: 'https://a.example/cover.png' }
    })
    expect(html).toContain('https://a.example/cover.png')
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

  test('a preview is the card of the link preview page', () => {
    const data = { title: 'Card title', description: 'Card text' }
    const url = 'https://example.com'
    expect(render('unknown', data)).toContain(
      renderMarkup(<HeroCard data={{ url, ...data }} />)
    )
  })
})

describe('the function profile', () => {
  const memoryOf = memory => {
    const text = textOf(
      render('function', { function: { value: 1, profiling: { memory } } })
    )
    return text
      .match(/Memory\s*([\d.]+ \w+|—)|([\d.]+ \w+|—)\s*Memory/)
      .slice(1)
      .find(Boolean)
  }

  test.each([
    [{ used: 2 * 1024 * 1024 }, '2.0 MB'],
    [{ used: 1.5 * 1024 * 1024, total: 9 * 1024 * 1024 }, '1.5 MB'],
    [{ used: 300 * 1024 }, '300 KB'],
    [{ used: 1000 * 1024 }, '1000 KB'],
    [{ used: 512 }, '1 KB'],
    [43 * 1024 * 1024, '43.0 MB'],
    [undefined, '—']
  ])('memory %j reads as %s', (memory, expected) => {
    expect(memoryOf(memory)).toBe(expected)
  })
})

describe('the space an output takes', () => {
  const styled = (vertical, data) =>
    styledTree(
      <StyledOutput
        req={{
          body: { data },
          D: { vertical, fullUrl: 'https://example.com' }
        }}
      />
    )
  const SIZE = { width: 1600, height: 800 }

  test.each([
    ['screenshot', 'IMG', { screenshot: { url: '/a.png', ...SIZE } }],
    [
      'animated',
      'VIDEO',
      { screenshot: { animated: { url: '/a.mp4', ...SIZE } } }
    ]
  ])(
    'a %s reserves its box before it loads, capped by the panel',
    (vertical, tag, data) => {
      const output = styled(vertical, data)
      const media = output.find(node => node.nodeName === tag)
      const style = output.styleOf(media)
      expect(style).toContain('aspect-ratio:1600/800')
      expect(style).toMatch(/width:min\(100%, ?calc\(\d+px \* 2\)\)/)
    }
  )

  test('a screenshot without dimensions still fits the panel', () => {
    const output = styled('screenshot', { screenshot: { url: '/a.png' } })
    const style = output.styleOf(output.find(node => node.nodeName === 'IMG'))
    expect(style).toMatch(/max-width:100%;max-height:\d+px/)
    expect(style).not.toContain('aspect-ratio')
  })

  test('a brand scrolls inside the panel', () => {
    const brand = { logo: { icon: { url: '/icon.png' } } }
    const output = styled('brand', { brand })
    const scrolling = output.all(node =>
      output.styleOf(node).includes(`max-height:${PANEL_HEIGHT};overflow:auto`)
    )
    expect(scrolling).toHaveLength(1)
  })

  test('a long value with no spaces wraps', () => {
    const value = 'javascript:'.repeat(40)
    const output = styled('extract', { url: value })
    const text = output.find(
      node => node.nodeName === 'SPAN' && node.textContent === value
    )
    expect(output.styleOf(text)).toContain('word-break:break-all')
    expect(output.styleOf(text)).toMatch(/(^|;)min-width:0px;/)
  })
})

test('a new logo is tried even after the previous one failed', async () => {
  const preview = logo => (
    <Output
      req={{
        body: { data: { logo: { url: logo } } },
        D: { vertical: 'metadata', fullUrl: 'https://example.com' }
      }}
    />
  )
  const page = await mountInFakeDom(preview('https://a.example/gone.png'), {
    window: { location: { hostname: 'microlink.io' } }
  })
  const logo = () => page.all(node => node.nodeName === 'IMG')[0]

  await page.fireError(logo())
  expect(logo().attributes.src).not.toBe('https://a.example/gone.png')

  await page.rerender(preview('https://b.example/logo.png'))
  expect(logo().attributes.src).toBe('https://b.example/logo.png')
  await page.unmount()
  vi.unstubAllGlobals()
})
