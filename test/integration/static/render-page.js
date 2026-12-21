import { once } from 'node:events'
import { readFileSync } from 'node:fs'
import http from 'node:http'
import puppeteer from 'puppeteer'
import { afterAll, beforeAll, describe, expect, test } from 'vitest'

import { compressPayload } from '../../../src/helpers/html-to-image'
import {
  NETWORK_NOT_BLOCKED,
  PAYLOAD_PARAM,
  RENDER_FAILED_IN_PAGE,
  RENDER_PAGE_CSP,
  RENDER_PAGE_HTML
} from '../../../src/helpers/html-render-page'

const PAGE_FILE = new URL('../../../static/render.html', import.meta.url)
const VERCEL_FILE = new URL('../../../vercel.json', import.meta.url)
const RENDER_PATH = '/render.html'
const TEST_TIMEOUT = 30_000

const CSP_HEADER = 'content-security-policy'

const lastRuleWins = rules =>
  Object.fromEntries(
    rules.flatMap(rule =>
      rule.headers.map(({ key, value }) => [key.toLowerCase(), value])
    )
  )

const renderPageHeaders = () =>
  lastRuleWins(
    JSON.parse(readFileSync(VERCEL_FILE, 'utf8')).headers.filter(({ source }) =>
      new RegExp(`^${source}$`).test(RENDER_PATH)
    )
  )

describe('the render page file', () => {
  test('is the page the helper builds', () => {
    expect(readFileSync(PAGE_FILE, 'utf8')).toBe(RENDER_PAGE_HTML)
  })

  test('is served with the render page CSP, not the site-wide one', () => {
    expect(renderPageHeaders()[CSP_HEADER]).toBe(RENDER_PAGE_CSP)
  })

  test('is never indexed nor cached past a deploy', () => {
    expect(renderPageHeaders()).toMatchObject({
      'x-robots-tag': 'noindex',
      'cache-control': 'public, max-age=0, must-revalidate'
    })
  })
})

describe('the render page in Chromium', () => {
  let browser
  let server
  let origin
  let servedCsp = RENDER_PAGE_CSP
  const hits = []

  beforeAll(async () => {
    const page = readFileSync(PAGE_FILE)
    const headers = renderPageHeaders()
    server = http.createServer((req, res) => {
      const { pathname } = new URL(req.url, 'http://localhost')
      if (pathname === RENDER_PATH) {
        for (const [key, value] of Object.entries(headers)) {
          res.setHeader(key, value)
        }
        res.setHeader(CSP_HEADER, servedCsp)
        res.setHeader('content-type', 'text/html; charset=utf-8')
        return res.end(page)
      }
      if (pathname !== '/favicon.ico') hits.push(`${req.method} ${pathname}`)
      if (pathname === '/pixel.png') {
        res.setHeader('content-type', 'image/png')
        return res.end(
          Buffer.from(
            'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
            'base64'
          )
        )
      }
      res.setHeader('access-control-allow-origin', '*')
      res.end('reached')
    })
    server.listen(0, '127.0.0.1')
    await once(server, 'listening')
    origin = `http://127.0.0.1:${server.address().port}`
    browser = await puppeteer.launch({ args: ['--no-sandbox'] })
  }, TEST_TIMEOUT)

  afterAll(async () => {
    await browser?.close()
    server?.close()
  })

  const open = async (
    html,
    { bypassCSP = false, csp = renderPageHeaders()[CSP_HEADER], onRequest } = {}
  ) => {
    hits.length = 0
    servedCsp = csp
    const page = await browser.newPage()
    if (onRequest) page.on('request', onRequest)
    await page.setBypassCSP(bypassCSP)
    const url = new URL(RENDER_PATH, origin)
    url.searchParams.set(PAYLOAD_PARAM, await compressPayload(html, {}))
    await page.goto(url.toString(), { waitUntil: 'load' })
    await page.waitForFunction(
      () => document.readyState === 'complete' && document.body,
      { timeout: 5000 }
    )
    await new Promise(resolve => setTimeout(resolve, 500))
    return page
  }

  test(
    'opened without a payload, shows an error instead of a blank page',
    async () => {
      const page = await browser.newPage()
      await page.goto(`${origin}${RENDER_PATH}`)
      await page.waitForFunction(
        message => document.documentElement.textContent.startsWith(message),
        { timeout: 5000 },
        RENDER_FAILED_IN_PAGE
      )
      await page.close()
    },
    TEST_TIMEOUT
  )

  const bodyText = page => page.evaluate(() => document.body?.innerText ?? '')

  test(
    'writes the HTML and runs its inline scripts',
    async () => {
      const page = await open(
        '<!doctype html><body><h1 id="t">waiting</h1><script>document.getElementById("t").textContent = "ran"</script></body>'
      )
      expect(await bodyText(page)).toBe('ran')
      await page.close()
    },
    TEST_TIMEOUT
  )

  test(
    'still loads images, so pictures in the HTML render',
    async () => {
      const page = await open(`<img id="i" src="${origin}/pixel.png">`)
      await page.waitForFunction(() => document.getElementById('i').complete)
      expect(
        await page.evaluate(() => document.getElementById('i').naturalWidth)
      ).toBe(1)
      expect(hits).toEqual(['GET /pixel.png'])
      await page.close()
    },
    TEST_TIMEOUT
  )

  test(
    'caller scripts cannot fetch, XHR, beacon, open sockets or submit forms',
    async () => {
      const page =
        await open(`<form id="f" method="post" action="${origin}/form"><input name="a" value="1"></form>
<pre id="out"></pre>
<script>
const out = []
const report = () => { document.getElementById('out').textContent = out.join(',') }
Promise.allSettled([
  fetch('${origin}/fetch').then(() => out.push('fetch:reached'), () => out.push('fetch:blocked')),
  new Promise(resolve => {
    const xhr = new XMLHttpRequest()
    xhr.onload = () => { out.push('xhr:reached'); resolve() }
    xhr.onerror = () => { out.push('xhr:blocked'); resolve() }
    try { xhr.open('POST', '${origin}/xhr'); xhr.send('x') } catch { out.push('xhr:blocked'); resolve() }
  }),
  new Promise(resolve => {
    try { out.push(navigator.sendBeacon('${origin}/beacon', 'x') ? 'beacon:queued' : 'beacon:blocked') } catch { out.push('beacon:blocked') }
    resolve()
  }),
  new Promise(resolve => {
    try {
      const socket = new WebSocket('${origin.replace('http', 'ws')}/socket')
      socket.onopen = () => { out.push('socket:reached'); resolve() }
      socket.onerror = () => { out.push('socket:blocked'); resolve() }
    } catch { out.push('socket:blocked'); resolve() }
  })
]).then(() => {
  try { document.getElementById('f').submit() } catch {}
  report()
})
</script>`)
      await page.waitForFunction(
        () => document.getElementById('out')?.textContent.includes('socket'),
        { timeout: 5000 }
      )
      await new Promise(resolve => setTimeout(resolve, 500))
      const outcomes = (
        await page.evaluate(() => document.getElementById('out').textContent)
      ).split(',')
      expect(outcomes).toEqual(
        expect.arrayContaining([
          'fetch:blocked',
          'xhr:blocked',
          'socket:blocked'
        ])
      )
      expect(hits).toEqual([])
      await page.close()
    },
    TEST_TIMEOUT
  )

  test(
    'forms stay blocked even if the sandbox ever allows them',
    async () => {
      const page = await open(
        `<form id="f" method="post" action="${origin}/form"></form><script>document.getElementById('f').submit()</script>`,
        {
          csp: RENDER_PAGE_CSP.replace(
            'sandbox allow-scripts',
            'sandbox allow-scripts allow-forms'
          )
        }
      )
      expect(hits).toEqual([])
      await page.close()
    },
    TEST_TIMEOUT
  )

  test(
    'caller scripts cannot start a worker',
    async () => {
      const page = await open(`<pre id="out">waiting</pre><script>
const worker = new Worker(URL.createObjectURL(new Blob(['postMessage(1)'])))
const report = outcome => () => { document.getElementById('out').textContent = outcome }
worker.onmessage = report('started')
worker.onerror = report('blocked')
</script>`)
      expect(await bodyText(page)).toBe('blocked')
      await page.close()
    },
    TEST_TIMEOUT
  )

  test(
    'assets linked over http load over https, as in the live preview',
    async () => {
      const requested = []
      const page = await open(
        '<link rel="stylesheet" href="http://assets.invalid/card.css">',
        { onRequest: request => requested.push(request.url()) }
      )
      expect(requested).toContain('https://assets.invalid/card.css')
      await page.close()
    },
    TEST_TIMEOUT
  )

  test(
    'caller scripts run in an opaque origin, away from microlink.io cookies and storage',
    async () => {
      const page = await open(`<pre id="out"></pre><script>
const read = fn => { try { fn(); return 'readable' } catch { return 'denied' } }
document.getElementById('out').textContent = [origin, read(() => localStorage.length), read(() => document.cookie)].join(',')
</script>`)
      expect(
        await page.evaluate(() => document.getElementById('out').textContent)
      ).toBe('null,denied,denied')
      await page.close()
    },
    TEST_TIMEOUT
  )

  test(
    'renders nothing when the CSP is bypassed, as browserless does for scripts, modules or styles',
    async () => {
      const page = await open(
        `<h1>caller</h1><script>fetch('${origin}/bypassed')</script>`,
        { bypassCSP: true }
      )
      expect(
        await page.evaluate(() => document.documentElement.textContent)
      ).toBe(`${RENDER_FAILED_IN_PAGE}${NETWORK_NOT_BLOCKED}`)
      expect(hits).toEqual([])
      await page.close()
    },
    TEST_TIMEOUT
  )
})
