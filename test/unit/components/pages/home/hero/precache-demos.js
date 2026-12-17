import { describe, expect, test, vi } from 'vitest'

import { CYCLE } from '../../../../../../src/components/pages/home/hero/constants'
import {
  cycleSnapshotKeys,
  precacheDemos,
  snapshotMediaUrls,
  whenIdle
} from '../../../../../../src/components/pages/home/hero/precache-demos'

const snapshotWith = data => ({ body: { data } })

describe('precaching the typing demo', () => {
  test('warms the brand logo icon, wordmark and dark variant, so the brand demo paints its logo at once', () => {
    expect(
      snapshotMediaUrls(
        snapshotWith({
          brand: {
            logo: {
              icon: { url: 'https://stripe.com/icon.png' },
              wordmark: { url: 'https://stripe.com/wordmark.svg' },
              dark: { url: 'https://stripe.com/dark.svg' }
            }
          }
        })
      )
    ).toEqual([
      'https://stripe.com/icon.png',
      'https://stripe.com/wordmark.svg',
      'https://stripe.com/dark.svg'
    ])
    expect(snapshotMediaUrls(snapshotWith({ brand: { logo: null } }))).toEqual(
      []
    )
  })

  test('the brand demo is in the typing cycle', () => {
    expect(cycleSnapshotKeys(CYCLE)).toContain('brand')
  })

  test('covers every typed demo once, search included', () => {
    const keys = cycleSnapshotKeys(CYCLE)
    expect(keys).toEqual(
      expect.arrayContaining(['markdown', 'instagram', 'xarticle', 'search'])
    )
    expect(new Set(keys).size).toBe(keys.length)
    expect(keys).toHaveLength(CYCLE.length)
  })

  test('warms the place thumbnails of a maps result at the size it paints', () => {
    expect(
      snapshotMediaUrls(
        snapshotWith({
          type: 'maps',
          results: [
            {
              thumbnail: { url: 'https://lh3.googleusercontent.com/a' },
              url: 'https://place.example'
            },
            { title: 'no photo' }
          ]
        })
      )
    ).toEqual(['https://lh3.googleusercontent.com/a=w128-h128-k-no'])
  })

  test('warms the site icon of each web search result', () => {
    expect(
      snapshotMediaUrls(
        snapshotWith({
          results: [
            { url: 'https://www.semrush.com/blog/x' },
            { title: 'no url' }
          ]
        })
      )
    ).toEqual(['https://unavatar.io/domain/semrush.com?fallback=false'])
  })

  test('reads the images a result will paint', () => {
    expect(
      snapshotMediaUrls(
        snapshotWith({
          screenshot: { url: '/shot.png' },
          image: { url: '/cover.webp' },
          logo: { url: '/logo.svg' },
          video: { url: '/clip.mp4' }
        })
      )
    ).toEqual(['/shot.png', '/cover.webp', '/logo.svg'])
    expect(snapshotMediaUrls(null)).toEqual([])
    expect(snapshotMediaUrls(snapshotWith({ markdown: '# hi' }))).toEqual([])
  })

  test('fetches every result and warms its images', async () => {
    const fetchSnapshot = vi.fn(async key =>
      snapshotWith({ image: { url: `/${key}.png` } })
    )
    const warmImage = vi.fn()
    await precacheDemos({
      keys: ['screenshot', 'pdf'],
      fetchSnapshot,
      warmImage,
      saveData: false
    })
    expect(fetchSnapshot.mock.calls.map(([v]) => v)).toEqual([
      'screenshot',
      'pdf'
    ])
    expect(warmImage.mock.calls.map(([url]) => url).sort()).toEqual([
      '/pdf.png',
      '/screenshot.png'
    ])
  })

  test('with Save-Data on, fetches the results but skips the images', async () => {
    const warmImage = vi.fn()
    await precacheDemos({
      keys: ['screenshot'],
      fetchSnapshot: async () => snapshotWith({ image: { url: '/a.png' } }),
      warmImage,
      saveData: true
    })
    expect(warmImage).not.toHaveBeenCalled()
  })

  test('schedules during idle when the browser can, and on a timer when it cannot', () => {
    const run = vi.fn()
    const idleHost = {
      requestIdleCallback: vi.fn(() => 7),
      cancelIdleCallback: vi.fn()
    }
    whenIdle(run, idleHost)()
    expect(idleHost.requestIdleCallback).toHaveBeenCalledWith(run, {
      timeout: 2000
    })
    expect(idleHost.cancelIdleCallback).toHaveBeenCalledWith(7)

    const timerHost = {
      setTimeout: vi.fn(() => 9),
      clearTimeout: vi.fn()
    }
    whenIdle(run, timerHost)()
    expect(timerHost.setTimeout).toHaveBeenCalledWith(run, 2000)
    expect(timerHost.clearTimeout).toHaveBeenCalledWith(9)
  })

  test('a missing result does not stop the others', async () => {
    const warmImage = vi.fn()
    await precacheDemos({
      keys: ['pdf', 'logo'],
      fetchSnapshot: async key =>
        key === 'pdf' ? null : snapshotWith({ logo: { url: '/l.svg' } }),
      warmImage,
      saveData: false
    })
    expect(warmImage).toHaveBeenCalledWith('/l.svg')
  })
})
