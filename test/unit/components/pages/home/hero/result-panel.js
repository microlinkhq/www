import React from 'react'
import { describe, expect, test, vi } from 'vitest'

import {
  MAPS_EXAMPLE,
  SEARCH_EXAMPLE
} from '../../../../../../src/components/pages/home/catalog'
import {
  DEFAULT_URLS,
  demoPick,
  derive
} from '../../../../../../src/components/pages/home/hero/constants'
import {
  ResultPanel,
  copyLabel,
  copyPayload
} from '../../../../../../src/components/pages/home/hero/result-panel'
import { colors } from '../../../../../../src/theme'
import { mountInFakeDom } from '../../../../../utils/fake-dom'
import { renderMarkup } from '../../../../../utils/render-markup'
import { styledTree } from '../../../../../utils/styled-tree'

vi.mock('helpers/gtag', () => ({
  trackEvent: (...args) => globalThis.__trackEvent?.(...args)
}))

const FULL_URL = 'https://example.com'
const API_URL = `https://api.microlink.io/?url=${encodeURIComponent(FULL_URL)}`
const PRO_URL = `https://pro.microlink.io/?url=${encodeURIComponent(FULL_URL)}`
const BODY = { status: 'success', data: { title: 'Example' } }

const render = ({ tab = 'data', ...req }) =>
  renderMarkup(
    <ResultPanel
      tab={tab}
      setTab={() => {}}
      req={{
        D: { vertical: 'metadata', fullUrl: FULL_URL },
        apiUrl: API_URL,
        ...req
      }}
    />
  )

const browserLink = html =>
  html.match(/<a[^>]*aria-label="Open API request in browser"[^>]*>/)?.[0]

const hrefOf = tag => tag.match(/href="([^"]+)"/)[1].replace(/&amp;/g, '&')

describe('hero result panel actions', () => {
  test('a settled request links to its API URL in a new tab', () => {
    const link = browserLink(render({ status: 'success', body: BODY }))
    expect(hrefOf(link)).toBe(API_URL)
    expect(link).toContain('target="_blank"')
    expect(link).toContain('rel="noopener noreferrer"')
  })

  test('a function has no link: a browser cannot send the key it needs', () => {
    const html = render({
      status: 'success',
      body: BODY,
      D: { vertical: 'function', fullUrl: FULL_URL }
    })
    expect(browserLink(html)).toBeUndefined()
    expect(html).toContain('aria-label="Copy result"')
  })

  test('search has no link: its API URL is a placeholder, not the search', () => {
    const html = render({
      status: 'success',
      body: BODY,
      apiUrl: PRO_URL,
      D: { vertical: 'search', fullUrl: FULL_URL }
    })
    expect(browserLink(html)).toBeUndefined()
    expect(html).toContain('aria-label="Copy result"')
  })

  test.each(['error', 'rate-limited'])(
    'a %s request still links to the request it made',
    status => {
      expect(hrefOf(browserLink(render({ status })))).toBe(API_URL)
    }
  )

  test('a loading request has no link and no copy button', () => {
    const html = render({ status: 'loading' })
    expect(browserLink(html)).toBeUndefined()
    expect(html).not.toContain('aria-label="Copy result"')
  })

  test('copy is offered only once there is a body to copy', () => {
    expect(render({ status: 'success', body: BODY })).toContain(
      'aria-label="Copy result"'
    )
    expect(render({ status: 'success' })).not.toContain(
      'aria-label="Copy result"'
    )
  })

  test.each(['error', 'rate-limited'])(
    'a %s request has nothing to copy',
    status => {
      expect(render({ status, body: BODY })).not.toContain(
        'aria-label="Copy result"'
      )
    }
  )
})

describe('hero result panel data tab', () => {
  test('the JSON opens with the request URL as a comment, without protocol', () => {
    const html = render({ status: 'success', body: BODY })
    const comment = `// api.microlink.io/?url=${encodeURIComponent(FULL_URL)}`
    expect(html.replace(/&amp;/g, '&')).toContain(`>${comment}</span>`)
  })

  test('an http request URL loses its protocol too', () => {
    const html = render({
      status: 'success',
      body: BODY,
      apiUrl: 'http://localhost:3000/?url=x'
    })
    expect(html).toContain('>// localhost:3000/?url=x</span>')
  })

  test('the panel is labelled by the selected tab', () => {
    const html = render({ tab: 'timing', status: 'success', body: BODY })
    expect(html).toMatch(
      /id="hero-tabpanel" role="tabpanel" aria-labelledby="hero-tab-3"/
    )
  })
})

describe('prompt tab', () => {
  test('shows the agent prompt for the request on screen', () => {
    const html = render({ tab: 'prompt', status: 'success', body: BODY })
    expect(html).toContain('// Paste it into any AI agent')
    expect(html).toContain('Using the Microlink MCP server')
    expect(html).toContain(`extract the metadata from ${FULL_URL}`)
    expect(html).toContain('aria-label="Copy prompt"')
  })

  test('copies the prompt as plain text, without the API URL comment', () => {
    const req = {
      D: { vertical: 'metadata', fullUrl: FULL_URL },
      apiUrl: API_URL,
      body: BODY
    }
    const prompt = copyPayload(req, 'prompt')
    expect(prompt.startsWith('Using the Microlink MCP server')).toBe(true)
    expect(prompt).not.toContain(API_URL)
    expect(copyPayload(req, 'data').startsWith(`// ${API_URL}`)).toBe(true)
  })

  test('a search prompt names the surface and query, never a URL', () => {
    const web = copyPayload(
      { D: { vertical: 'search', fullUrl: DEFAULT_URLS.search } },
      'prompt'
    )
    expect(web).toContain(`search Google for "${SEARCH_EXAMPLE.query}"`)
    const maps = demoPick('maps')
    const mapsPrompt = copyPayload(
      { D: derive(maps.prompt, maps.vertical) },
      'prompt'
    )
    expect(mapsPrompt).toContain(
      `search Google Maps for "${MAPS_EXAMPLE.query}"`
    )
    expect(mapsPrompt).not.toContain('google.com/maps')
  })

  test('copy labels and analytics follow the tab', () => {
    expect(copyLabel('prompt')).toBe('Copy prompt')
    expect(copyLabel('code')).toBe('Copy result')
  })
})

describe('what each tab copies', () => {
  const REQUEST_COMMENT = `// ${API_URL}\n`
  const copied = (tab, req, ...snippet) =>
    copyPayload({ apiUrl: API_URL, ...req }, tab, ...snippet)

  test.each(['output', 'data'])(
    'the %s tab copies the request, then the formatted response',
    tab => {
      expect(copied(tab, { body: BODY })).toBe(
        REQUEST_COMMENT + JSON.stringify(BODY, null, 2)
      )
    }
  )

  test('the headers tab copies one header per line', () => {
    const headerRows = [
      { k: 'a', v: '1' },
      { k: 'b', v: '2' }
    ]
    expect(copied('headers', { headerRows })).toBe(
      REQUEST_COMMENT + 'a: 1\nb: 2'
    )
  })

  test('the timing tab copies one metric per line', () => {
    const bars = [{ name: 'total', dur: '10.0ms', share: '100%' }]
    expect(copied('timing', { bars })).toBe(
      REQUEST_COMMENT + 'total  10.0ms (100%)'
    )
  })

  const snippet = {
    binding: 'screenshot',
    method: 'screenshot',
    log: 'screenshot.url',
    comment: 'hosted screenshot URL'
  }

  test('the code tab copies a snippet that runs as pasted', () => {
    const code = copied('code', {}, snippet, FULL_URL)
    expect(code.startsWith(REQUEST_COMMENT)).toBe(true)
    expect(code).toContain('// npm install microlink.io')
    expect(code).toContain(
      `const screenshot = await microlink.screenshot('${FULL_URL}')`
    )
    expect(code).toContain('console.log(screenshot.url)')
  })

  test('the code tab passes the options of the product', () => {
    const opts = { animated: true }
    expect(copied('code', {}, { ...snippet, opts }, FULL_URL)).toContain(
      `('${FULL_URL}', { animated: true })`
    )
  })

  test('a click copies the open tab, tracks it, and turns the button green', async () => {
    const req = {
      D: { vertical: 'metadata', fullUrl: FULL_URL },
      apiUrl: API_URL,
      status: 'success',
      body: BODY
    }
    const panel = <ResultPanel tab='data' setTab={() => {}} req={req} />
    const writeText = vi.fn(async () => {})
    const track = vi.fn()
    vi.stubGlobal('navigator', { clipboard: { writeText } })
    vi.stubGlobal('__trackEvent', track)
    const page = await mountInFakeDom(panel, {
      window: { matchMedia: () => ({ matches: false }) }
    })
    const button = () => page.byLabel('Copy result')
    await page.click(button())
    expect(writeText).toHaveBeenCalledWith(copyPayload(req, 'data'))
    expect(track.mock.calls).toEqual([
      ['hero copy result', { tab: 'data', product: 'metadata' }]
    ])
    expect(button().attributes['data-copied']).toBe('true')
    await page.unmount()
    vi.unstubAllGlobals()

    const { css } = styledTree(panel)
    expect(css).toMatch(
      new RegExp(`\\[data-copied='true'\\]:hover\\{color:${colors.green8};`)
    )
  })
})
