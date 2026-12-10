import { describe, expect, it } from 'vitest'

import { buildLocalEmbedResponse } from '../../../src/helpers/embed-providers.js'

const NYTIMES_URLS = [
  'https://www.nytimes.com/interactive/2019/08/14/magazine/1619-america-slavery.html',
  'https://nytimes.com/2024/01/01/world/example.html',
  'https://cooking.nytimes.com/recipes/1017518-panzanella'
]

describe('buildLocalEmbedResponse', () => {
  it.each(NYTIMES_URLS)('leaves %s to the Microlink API', url => {
    expect(buildLocalEmbedResponse(url)).toBeNull()
  })

  it('still answers YouTube videos locally', () => {
    const response = buildLocalEmbedResponse(
      'https://www.youtube.com/watch?v=dQw4w9WgXcQ'
    )
    expect(response.publisher).toBe('YouTube')
    expect(response.iframe.html).toContain('youtube.com/embed/dQw4w9WgXcQ')
    expect(response.iframe.html).toContain('padding-bottom:56.25%')
  })

  it('frames YouTube Shorts as a vertical 9:16 player', () => {
    const response = buildLocalEmbedResponse(
      'https://www.youtube.com/shorts/aqz-KE-bpKQ'
    )
    expect(response.iframe.html).toContain('youtube.com/embed/aqz-KE-bpKQ')
    expect(response.iframe.html).toContain('max-width:360px')
    expect(response.iframe.html).toContain('177.78%')
    expect(response.iframe.html).not.toContain('56.25%')
  })

  it('keeps the 16:9 player for a watch URL that mentions a Short in its query', () => {
    const response = buildLocalEmbedResponse(
      'https://www.youtube.com/watch?v=dQw4w9WgXcQ&ref=https://www.youtube.com/shorts/aqz-KE-bpKQ'
    )
    expect(response.iframe.html).toContain('youtube.com/embed/dQw4w9WgXcQ')
    expect(response.iframe.html).toContain('padding-bottom:56.25%')
  })

  it('frames a Short from the mobile site as vertical too', () => {
    const response = buildLocalEmbedResponse(
      'https://m.youtube.com/shorts/aqz-KE-bpKQ'
    )
    expect(response.iframe.html).toContain('177.78%')
  })

  it.each([
    'http://www.youtube.com/shorts/aqz-KE-bpKQ',
    'youtube.com/shorts/aqz-KE-bpKQ',
    'https://www.YouTube.com/Shorts/aqz-KE-bpKQ'
  ])('frames %s as vertical, whatever the scheme or case', url => {
    expect(buildLocalEmbedResponse(url).iframe.html).toContain('177.78%')
  })

  it('returns null for invalid input', () => {
    expect(buildLocalEmbedResponse('')).toBeNull()
    expect(buildLocalEmbedResponse(undefined)).toBeNull()
    expect(buildLocalEmbedResponse('not a url')).toBeNull()
  })
})
