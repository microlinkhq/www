import { describe, expect, test } from 'vitest'

import { SEARCH_EXAMPLE } from '../../../../../../src/components/pages/home/catalog'
import heroDemoRequests from '../../../../../../src/components/pages/home/hero-demo-requests'
import {
  CODE_TAB,
  CYCLE,
  PROMPTS,
  derive,
  parseLocal
} from '../../../../../../src/components/pages/home/hero/constants'
import { AGENT_TASK } from '../../../../../../src/helpers/agent-prompt'

describe('home hero prompts', () => {
  test('per-vertical maps stay key-synced with PROMPTS', () => {
    const keys = Object.keys(PROMPTS).sort()
    expect(Object.keys(heroDemoRequests.REQUEST_OPTS).sort()).toEqual(keys)
    expect(Object.keys(CODE_TAB).sort()).toEqual(keys)
    expect(Object.keys(AGENT_TASK).sort()).toEqual(
      keys.filter(key => key !== 'search')
    )
  })

  test('every product prompt parses back to its vertical', () => {
    for (const [vertical, prompt] of Object.entries(PROMPTS)) {
      expect({ prompt, vertical: parseLocal(prompt).vertical }).toEqual({
        prompt,
        vertical
      })
    }
  })

  test('every typing-cycle sentence parses to the intended vertical', () => {
    const want = [
      'markdown',
      'screenshot',
      'metadata',
      'brand',
      'markdown',
      'extract',
      'metadata',
      'pdf',
      'markdown',
      'search'
    ]
    expect(want).toHaveLength(CYCLE.length)
    CYCLE.forEach((text, i) => {
      expect(parseLocal(text).vertical).toBe(want[i])
    })
  })

  test.each([
    'get brand of stripe.com',
    'brand colors of linear.app',
    'design system of vercel.com',
    'designsystem of vercel.com',
    'color palette of github.com',
    'colour palette of github.com',
    'what font does notion.so use',
    'what fonts does notion.so use',
    'typography of stripe.com',
    'style guide of stripe.com',
    'styleguide of stripe.com'
  ])('"%s" picks the brand vertical', text => {
    expect(parseLocal(text).vertical).toBe('brand')
  })

  test.each([
    'fetch logo of stripe.com',
    'fetch the logo of stripe.com',
    'brand logo of stripe.com',
    'favicon of stripe.com',
    'icon of stripe.com',
    'get brand logo of stripe.com',
    'get brand favicon of stripe.com',
    'get brand icon of stripe.com'
  ])('"%s" picks the brand vertical, which carries the logo', text => {
    expect(parseLocal(text).vertical).toBe('brand')
  })

  test('a pdf phrase stays pdf when the sentence also says logo', () => {
    expect(parseLocal('generate PDF of the logo at stripe.com').vertical).toBe(
      'pdf'
    )
  })

  test('a pdf keyword stays pdf when the sentence also says logo', () => {
    expect(parseLocal('pdf of the logo at stripe.com').vertical).toBe('pdf')
  })

  test('a screenshot keyword stays screenshot when the sentence also says logo', () => {
    expect(parseLocal('screenshot of the logo at stripe.com').vertical).toBe(
      'screenshot'
    )
  })

  test('the brand sentence in the typing cycle is get brand of stripe.com', () => {
    expect(CYCLE.find(text => text.startsWith('get brand of '))).toBe(
      'get brand of stripe.com'
    )
  })

  test('the brand code sample sends the request the demo sends', () => {
    const { binding, method, opts, log, comment } = CODE_TAB.brand
    expect(opts).toEqual(heroDemoRequests.REQUEST_OPTS.brand)
    expect(opts).toEqual({ brand: true, meta: false })
    expect({ binding, method, log, comment }).toEqual({
      binding: '{ brand }',
      method: 'metadata',
      log: 'brand.colors',
      comment: '{ primary, background, text, palette, … }'
    })
  })

  test('every typed prompt resolves to its own bundled result, so cycling never calls the API', () => {
    const keys = CYCLE.map(text => {
      expect(text).not.toMatch(/\/$/)
      const { vertical, url } = parseLocal(text)
      if (vertical === 'search') return 'search'
      return heroDemoRequests.snapshotKeyFor(
        vertical,
        heroDemoRequests.canonicalDemoUrl(url, vertical)
      )
    })
    expect(keys).not.toContain(null)
    expect(new Set(keys).size).toBe(keys.length)
    expect(keys).toContain('instagram')
    expect(keys).toContain('xarticle')
    expect(keys).toContain('lyrics')
    expect(CYCLE.map(text => parseLocal(text).vertical)).not.toContain(
      'lighthouse'
    )
  })

  test('the markdown request skips metadata and the table of contents, so it opens on the page content', () => {
    expect(heroDemoRequests.REQUEST_OPTS.markdown).toEqual({
      data: { markdown: { attr: 'markdown', toc: false } },
      meta: false
    })
  })

  test('lyrics and transcript prompts parse to markdown, the YouTube transcript', () => {
    const lyrics = CYCLE.find(text => text.startsWith('get lyrics of '))
    expect(lyrics).toBe('get lyrics of youtube.com/watch?v=dQw4w9WgXcQ')
    expect(parseLocal(lyrics)).toMatchObject({
      vertical: 'markdown',
      url: 'https://youtube.com/watch?v=dQw4w9WgXcQ'
    })
    expect(
      parseLocal('get the transcript of youtube.com/watch?v=abc').vertical
    ).toBe('markdown')
  })

  test('product data prompts parse to data extraction', () => {
    expect(
      parseLocal('extract product data of amazon.com/dp/0735211299').vertical
    ).toBe('extract')
    expect(parseLocal('get the price of amazon.com/dp/B0C').vertical).toBe(
      'extract'
    )
    expect(
      parseLocal('extract metadata of linkedin.com/in/satyanadella').vertical
    ).toBe('metadata')
    expect(
      parseLocal('extract video of youtube.com/watch?v=dQw4w9WgXcQ').vertical
    ).toBe('video')
  })

  test('a typed product phrase wins over keywords inside the query', () => {
    expect(
      parseLocal('search the web for technical seo checklist').vertical
    ).toBe('search')
    expect(parseLocal('search the web for open graph tags').vertical).toBe(
      'search'
    )
    expect(parseLocal('seo tags of vercel.com').vertical).toBe('metadata')
  })

  test('the search prompt types the bundled query, with no URL', () => {
    const search = CYCLE.find(text => parseLocal(text).vertical === 'search')
    expect(search).toBe(`search the web for ${SEARCH_EXAMPLE.query}`)
    expect(parseLocal(search).url).toBeFalsy()
  })

  test('the main example gets markdown', () => {
    expect(CYCLE[0]).toMatch(/^get markdown of /)
  })

  test('a product phrase matches its own case and word boundaries', () => {
    expect(parseLocal('get HTML of example.com').vertical).toBe('html')
    expect(parseLocal('get html of example.com').vertical).toBe('html')
    expect(parseLocal('get HTML for a screenshot').vertical).toBe('html')
    expect(parseLocal('generate PDF of example.com').vertical).toBe('pdf')
    expect(parseLocal('generate PDF of the screenshot').vertical).toBe('pdf')
    expect(parseLocal('search the web for a screenshot').vertical).toBe(
      'search'
    )
    expect(parseLocal('screenshot via search the web').vertical).toBe('search')
    expect(parseLocal('research the web').vertical).toBe('screenshot')
    expect(parseLocal('research the web for open graph tags').vertical).toBe(
      'metadata'
    )
    expect(
      parseLocal('research the web for open graph, then search the web')
        .vertical
    ).toBe('search')
    expect(parseLocal('search the webextra for screenshots').vertical).toBe(
      'screenshot'
    )
  })

  test('a keyword that is not a typed phrase still picks that product', () => {
    expect(parseLocal('pdf of example.com').vertical).toBe('pdf')
  })

  test('text with no product phrase or keyword stays on screenshot', () => {
    expect(parseLocal('hello there').vertical).toBe('screenshot')
  })
})

describe('the URL a prompt runs', () => {
  const { DEMO_URLS } = heroDemoRequests

  test('a typed demo site runs its saved URL', () => {
    expect(derive('take screenshot of apple.com').fullUrl).toBe(
      DEMO_URLS.screenshot
    )
  })

  test('any other site runs as typed', () => {
    expect(derive('take screenshot of stripe.com').fullUrl).toBe(
      'https://stripe.com'
    )
  })

  test('a prompt with no URL runs the example of its product', () => {
    expect(derive('generate PDF').fullUrl).toBe(DEMO_URLS.pdf)
    expect(derive('generate PDF', 'brand').fullUrl).toBe(DEMO_URLS.brand)
  })
})
