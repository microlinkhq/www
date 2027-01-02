import { parse } from '@microlink/prompt'
import { describe, expect, test } from 'vitest'

import { SEARCH_EXAMPLE } from '../../../../../../src/data/google-examples'
import heroDemoRequests from '../../../../../../src/components/pages/home/hero-demo-requests'
import {
  CODE_TAB,
  CYCLE,
  PROMPTS,
  derive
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
      expect({ prompt, vertical: parse(prompt).action }).toEqual({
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
      expect(parse(text).action).toBe(want[i])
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
    expect(parse(text).action).toBe('brand')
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
    expect(parse(text).action).toBe('brand')
  })

  test('a pdf phrase stays pdf when the sentence also says logo', () => {
    expect(parse('generate PDF of the logo at stripe.com').action).toBe('pdf')
  })

  test('a pdf keyword stays pdf when the sentence also says logo', () => {
    expect(parse('pdf of the logo at stripe.com').action).toBe('pdf')
  })

  test('a screenshot keyword stays screenshot when the sentence also says logo', () => {
    expect(parse('screenshot of the logo at stripe.com').action).toBe(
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
      const { action: vertical, url } = parse(text)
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
    expect(CYCLE.map(text => parse(text).action)).not.toContain('lighthouse')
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
    expect(parse(lyrics)).toMatchObject({
      action: 'markdown',
      url: 'https://youtube.com/watch?v=dQw4w9WgXcQ'
    })
    expect(parse('get the transcript of youtube.com/watch?v=abc').action).toBe(
      'markdown'
    )
  })

  test('product data prompts parse to data extraction', () => {
    expect(
      parse('extract product data of amazon.com/dp/0735211299').action
    ).toBe('extract')
    expect(parse('get the price of amazon.com/dp/B0C').action).toBe('extract')
    expect(
      parse('extract metadata of linkedin.com/in/satyanadella').action
    ).toBe('metadata')
    expect(
      parse('extract video of youtube.com/watch?v=dQw4w9WgXcQ').action
    ).toBe('video')
  })

  test('a typed product phrase wins over keywords inside the query', () => {
    expect(parse('search the web for technical seo checklist').action).toBe(
      'search'
    )
    expect(parse('search the web for open graph tags').action).toBe('search')
    expect(parse('seo tags of vercel.com').action).toBe('metadata')
  })

  test('the search prompt types the bundled query, with no URL', () => {
    const search = CYCLE.find(text => parse(text).action === 'search')
    expect(search).toBe(`search the web for ${SEARCH_EXAMPLE.query}`)
    expect(parse(search).url).toBeFalsy()
  })

  test('the main example gets markdown', () => {
    expect(CYCLE[0]).toMatch(/^get markdown of /)
  })

  test('a product phrase matches its own case and word boundaries', () => {
    expect(parse('get HTML of example.com').action).toBe('html')
    expect(parse('get html of example.com').action).toBe('html')
    expect(parse('get HTML for a screenshot').action).toBe('html')
    expect(parse('generate PDF of example.com').action).toBe('pdf')
    expect(parse('generate PDF of the screenshot').action).toBe('pdf')
    expect(parse('search the web for a screenshot').action).toBe('search')
    expect(parse('screenshot via search the web').action).toBe('search')
    expect(parse('research the web').action).toBe('screenshot')
    expect(parse('research the web for open graph tags').action).toBe(
      'metadata'
    )
    expect(
      parse('research the web for open graph, then search the web').action
    ).toBe('search')
    expect(parse('research the webextra for screenshots').action).toBe(
      'screenshot'
    )
    expect(parse('search for pdf generators').action).toBe('search')
  })

  test('a keyword that is not a typed phrase still picks that product', () => {
    expect(parse('pdf of example.com').action).toBe('pdf')
  })

  test('text with no product phrase or keyword stays on screenshot', () => {
    expect(parse('hello there').action).toBe('screenshot')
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

  test('a prompt says whether it ran an example in place of what was typed', () => {
    expect(derive('Video de fxreplay')).toMatchObject({
      vertical: 'video',
      fullUrl: DEMO_URLS.video,
      ranExample: true
    })
    expect(derive('extract video of fxreplay.com').ranExample).toBe(false)
    expect(derive('take screenshot of localhost:3000').ranExample).toBe(true)
  })

  test('a search for anything but the saved query ran an example', () => {
    expect(derive('search the web for fxreplay').ranExample).toBe(true)
    expect(derive('search google maps for pizza in lisbon').ranExample).toBe(
      true
    )
    expect(
      derive(`Search the web for ${SEARCH_EXAMPLE.query.toUpperCase()}`)
        .ranExample
    ).toBe(false)
  })

  test('no example the page offers is reported as a stand-in or as not understood', () => {
    for (const prompt of CYCLE) {
      expect({ prompt, ...derive(prompt) }).toMatchObject({
        prompt,
        ranExample: false,
        actionMatched: true
      })
    }
  })

  test('a prompt says whether its words named a product', () => {
    expect(derive('hello there').actionMatched).toBe(false)
    expect(derive('generate PDF of stripe.com').actionMatched).toBe(true)
    expect(derive('hello there', 'pdf').actionMatched).toBe(true)
  })

  test('an accent a phone keyboard adds does not change the product', () => {
    expect(
      derive(
        'Récord a video of the charts in movement in http://v0-kikofxcharts.vercel.app'
      )
    ).toMatchObject({
      vertical: 'animated',
      fullUrl: 'http://v0-kikofxcharts.vercel.app',
      ranExample: false
    })
  })
})
