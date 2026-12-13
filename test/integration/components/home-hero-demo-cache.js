import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, test } from 'vitest'
import heroDemoRequests from '../../../src/components/pages/home/hero-demo-requests.js'
import { parseServerTiming } from '../../../src/helpers/server-timing.js'
import { headerRows } from '../../../src/helpers/response-headers.js'
import { sourceHarness } from '../../utils/eval-source.mjs'

const {
  DEMO_URLS,
  SNAPSHOT_URLS,
  INITIAL_VERTICAL,
  REQUEST_OPTS,
  FN_SNIPPET,
  heroDemoPath,
  shortUrl,
  canonicalDemoUrl
} = heroDemoRequests

const HERO_DIR = path.join(process.cwd(), 'src/components/pages/home/hero')

const { source: constants, slice: constantsSlice } = sourceHarness(
  'src/components/pages/home/hero/constants.js'
)

const {
  source: requests,
  slice: requestsSlice,
  evaluate
} = sourceHarness('src/components/pages/home/hero/requests.js')

const { source: run } = sourceHarness(
  'src/components/pages/home/hero/use-run-request.js'
)

const { source: gate } = sourceHarness(
  'src/components/pages/home/hero/request-gate.js'
)

const { slice: heroSlice } = sourceHarness(
  'src/components/pages/home/hero/index.js'
)

const source = fs
  .readdirSync(HERO_DIR)
  .sort()
  .map(file => fs.readFileSync(path.join(HERO_DIR, file), 'utf8'))
  .join('\n')

describe('hero demo requests module', () => {
  test('covers every product except search', () => {
    const expected = Object.keys(REQUEST_OPTS)
      .filter(key => key !== 'search')
      .sort()
    expect(Object.keys(DEMO_URLS).sort()).toEqual(expected)
  })

  test('every demo URL is absolute https', () => {
    for (const url of Object.values(DEMO_URLS)) {
      expect(url).toMatch(/^https:\/\//)
    }
  })

  test('snapshots skip the demos that cannot be captured at build time', () => {
    expect(SNAPSHOT_URLS.lighthouse).toBeUndefined()
    expect(SNAPSHOT_URLS.search).toBeUndefined()
    expect(Object.keys(SNAPSHOT_URLS).sort()).toEqual(
      Object.keys(DEMO_URLS)
        .filter(key => key !== 'lighthouse')
        .sort()
    )
    expect(SNAPSHOT_URLS[INITIAL_VERTICAL]).toBe(DEMO_URLS[INITIAL_VERTICAL])
  })

  test('function opts embed the shared snippet', () => {
    expect(REQUEST_OPTS.function.function).toBe(FN_SNIPPET)
  })

  test('heroDemoPath maps a vertical to its static snapshot', () => {
    expect(heroDemoPath('screenshot')).toBe('/data/hero-demo/screenshot.json')
  })

  test('hero consumes the shared module instead of inline maps', () => {
    expect(constants).toContain(
      "import heroDemoRequests from 'components/pages/home/hero-demo-requests'"
    )
    expect(constants).toContain('...heroDemoRequests.DEMO_URLS')
  })
})

describe('hero demo url canonicalization', () => {
  test('demo prompts canonicalize back to the exact snapshot URL', () => {
    for (const [vertical, url] of Object.entries(DEMO_URLS)) {
      expect(canonicalDemoUrl(`https://${shortUrl(url)}`, vertical)).toBe(url)
    }
  })

  test('the initial cycle prompt hits the snapshot gate', () => {
    expect(canonicalDemoUrl('https://apple.com', 'screenshot')).toBe(
      DEMO_URLS.screenshot
    )
  })

  test('user URLs that are not demos stay untouched', () => {
    expect(canonicalDemoUrl('https://stripe.com', 'screenshot')).toBe(
      'https://stripe.com'
    )
    expect(canonicalDemoUrl('https://www.apple.com/music', 'screenshot')).toBe(
      'https://www.apple.com/music'
    )
  })

  test('derive routes typed URLs through canonicalization', () => {
    const derive = constantsSlice('const derive', 'export {')
    expect(derive).toContain('canonicalDemoUrl(p.url, v)')
  })
})

describe('hero demo snapshot cache', () => {
  test('runRequest serves snapshot demos before hitting the API', () => {
    expect(run).toContain(
      'const snapshotKey = snapshotKeyFor(snapshot.vertical, snapshot.fullUrl)'
    )
    expect(run).toContain('if (snapshotKey) {')
    expect(gate).toContain('cached.apiUrl === apiUrl')
    expect(run.indexOf('fetchDemoSnapshot')).toBeGreaterThan(-1)
    expect(run.indexOf('fetchDemoSnapshot')).toBeLessThan(
      run.indexOf('await microlink.request(')
    )
  })

  test('snapshot runs defer the loading state behind a grace timer', () => {
    const gate = run.slice(
      run.indexOf('if (snapshotKey) {'),
      run.indexOf('const t0')
    )
    expect(gate).toContain('window.setTimeout')
    expect(gate).toContain(', 150)')
    expect(gate).toContain('window.clearTimeout(loadingTimer)')
    expect(gate.indexOf('window.setTimeout')).toBeLessThan(
      gate.indexOf('await fetchDemoSnapshot')
    )
    expect(gate.indexOf('await fetchDemoSnapshot')).toBeLessThan(
      gate.indexOf('window.clearTimeout')
    )
  })

  test('snapshot fetches are memoized per demo', () => {
    const cache = requestsSlice('const demoSnapshots', 'const snapshotReq')
    expect(cache).toContain('demoSnapshots.get(key)')
    expect(cache).toContain('demoSnapshots.set(key, promise)')
    expect(cache).toContain('heroDemoPath(key)')
    expect(cache).toContain('res.ok ? res.json() : null')
    expect(cache).toContain('.catch(() => null)')
    expect(cache).toContain('cacheSnapshotResult(demoSnapshots, key, snapshot)')
  })

  test('snapshots are fetched by the run and by the idle precache, through the same memoized fetch', () => {
    expect(source.match(/fetchDemoSnapshot\(/g).length).toBeGreaterThan(0)
    expect(source.match(/\.fetch\(heroDemoPath\(/g)).toHaveLength(1)
    expect(source).toContain('fetchSnapshot: fetchDemoSnapshot')
    expect(source).toContain('usePrecacheDemos()')
  })

  test('extra demos share a product with a default demo and keep their own snapshot', () => {
    const { SNAPSHOT_DEMOS, snapshotKeyFor } = heroDemoRequests
    expect(SNAPSHOT_DEMOS.instagram.vertical).toBe('metadata')
    expect(SNAPSHOT_DEMOS.xarticle.vertical).toBe('markdown')
    expect(snapshotKeyFor('metadata', DEMO_URLS.metadata)).toBe('metadata')
    expect(snapshotKeyFor('metadata', SNAPSHOT_DEMOS.instagram.url)).toBe(
      'instagram'
    )
    expect(snapshotKeyFor('markdown', SNAPSHOT_DEMOS.xarticle.url)).toBe(
      'xarticle'
    )
    expect(snapshotKeyFor('screenshot', SNAPSHOT_DEMOS.instagram.url)).toBe(
      null
    )
    expect(snapshotKeyFor('metadata', 'https://example.com')).toBe(null)
    expect(
      canonicalDemoUrl('https://instagram.com/p/DcOX3hWFiey', 'metadata')
    ).toBe(SNAPSHOT_DEMOS.instagram.url)
  })

  test('the panel height is a single derived constant', () => {
    const output = fs.readFileSync(
      path.join(process.cwd(), 'src/components/pages/home/output.js'),
      'utf8'
    )
    expect(output).toContain('const MEDIA_MAX_HEIGHT = 440')
    expect(output).toContain('export const PANEL_HEIGHT = ')
    expect(output).toContain('MEDIA_MAX_HEIGHT + STAGE_PADDING * 2')
    expect(source).toMatch(
      /const PANEL_WITH_CHROME_HEIGHT = `calc\(\$\{PANEL_HEIGHT\} \+ \$\{TOOLBAR_HEIGHT\}\)`/
    )
    expect(source).toContain(
      'minHeight: [null, null, PANEL_WITH_CHROME_HEIGHT, PANEL_WITH_CHROME_HEIGHT]'
    )
    expect(source).not.toContain("'504px'")
    expect(output).not.toContain("'504px'")
  })

  test('the initial request is seeded from the bundled snapshot', () => {
    expect(source).toContain(
      "import initialSnapshot from '../../../../../static/data/hero-demo/markdown.json'"
    )
    expect(INITIAL_VERTICAL).toBe('markdown')
    expect(source).toContain(
      'demoSnapshots.set(INITIAL_VERTICAL, Promise.resolve(initialSnapshot))'
    )
    expect(source).toContain('useState(INITIAL_REQ)')
    expect(source).toContain(
      'initialSnapshot.apiUrl === loadingReq(INITIAL_SNAPSHOT).apiUrl'
    )
  })

  const snapshotFile = path.join(
    process.cwd(),
    `static/data/hero-demo/${INITIAL_VERTICAL}.json`
  )

  test.skipIf(!fs.existsSync(snapshotFile))(
    'the bundled snapshot matches what the hero will request',
    () => {
      const snapshot = JSON.parse(fs.readFileSync(snapshotFile))
      expect(snapshot.apiUrl).toContain(
        encodeURIComponent(DEMO_URLS[INITIAL_VERTICAL])
      )
      expect(snapshot.body.status).toBe('success')
      expect(snapshot.headers).toBeTypeOf('object')
    }
  )

  test('the product picker fills the vertical demo URL unless the user typed one', () => {
    const pick = heroSlice('const typedUrl', 'const MENU_COLS')
    expect(pick).toContain(
      'canonicalDemoUrl(p.url, v) === DEFAULT_URLS[v] ? null : p.raw'
    )
    expect(pick).toContain(
      "typedUrl() || (k !== 'search' && shortUrl(DEFAULT_URLS[k]))"
    )
  })

  test('demoKey treats protocol, www and trailing slash as equivalent', () => {
    expect(heroDemoRequests.demoKey('https://www.apple.com/music/')).toBe(
      heroDemoRequests.demoKey('http://apple.com/music')
    )
    expect(heroDemoRequests.demoKey('https://stripe.com')).not.toBe(
      heroDemoRequests.demoKey('https://www.apple.com/music')
    )
  })

  test('snapshotReq rebuilds the full response state for both paths', () => {
    expect(requests).toContain(
      "import { headerRows } from 'helpers/response-headers'"
    )
    const snapshotReq = evaluate(
      requestsSlice('const snapshotReq', 'demoSnapshots.set(INITIAL_VERTICAL'),
      'snapshotReq',
      { parseServerTiming, headerRows }
    )
    const snapshot = { vertical: 'screenshot', fullUrl: DEMO_URLS.screenshot }
    const cached = {
      apiUrl: 'https://api.microlink.io/?url=x',
      body: { status: 'success', data: { url: 'x' } },
      headers: {
        'x-response-time': '12ms',
        'server-timing': 'total;dur=123.4'
      }
    }
    const req = snapshotReq(snapshot, cached, 18)
    expect(req.status).toBe('success')
    expect(req.apiUrl).toBe(cached.apiUrl)
    expect(req.body).toBe(cached.body)
    expect(req.elapsedMs).toBe(18)
    expect(req.totalMs).toBe(123.4)
    expect(req.headerRows).toEqual([
      { k: 'server-timing', v: 'total;dur=123.4' },
      { k: 'x-response-time', v: '12ms' }
    ])
    expect(req.bars).toHaveLength(1)
  })

  test('live responses are normalized to plain headers before snapshotReq', () => {
    expect(run).toContain('Object.fromEntries(response.headers.entries())')
    expect(headerRows({ b: '2', a: '1' })).toEqual([
      { k: 'a', v: '1' },
      { k: 'b', v: '2' }
    ])
    expect(headerRows(null)).toEqual([])
  })
})
