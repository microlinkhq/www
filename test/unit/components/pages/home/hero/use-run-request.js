import fs from 'node:fs'
import path from 'node:path'

import { describe, expect, test } from 'vitest'

import {
  LOADING_DELAY_MS,
  armLoading,
  bundledSnapshotOutcome,
  cacheSnapshotResult,
  cancelInFlight,
  invalidateCyclingRequest,
  settleCancelledRequest,
  trackRequestUpdate
} from '../../../../../../src/components/pages/home/hero/request-gate'

const read = relpath =>
  fs.readFileSync(path.join(process.cwd(), relpath), 'utf8')

describe('hero demo requests', () => {
  test('taking over drops the cycling request and leaves a later one running', () => {
    expect(invalidateCyclingRequest(false, 3)).toBe(4)
    expect(invalidateCyclingRequest(true, 3)).toBe(3)
  })

  test('editing cancels the request in flight', () => {
    expect(cancelInFlight(4)).toBe(5)
    const previous = { status: 'success', body: { ok: true } }
    const loading = { status: 'loading', D: { vertical: 'pdf' } }
    const tracked = trackRequestUpdate(previous, loading)
    expect(tracked.settled).toBe(previous)
    expect(settleCancelledRequest(tracked)).toBe(previous)
    const again = trackRequestUpdate(tracked, {
      status: 'loading',
      D: { vertical: 'html' }
    })
    expect(again.settled).toBe(previous)
    expect(settleCancelledRequest({ status: 'loading' }).status).toBe('idle')
    expect(
      settleCancelledRequest({
        status: 'loading',
        settled: { status: 'loading' }
      }).status
    ).toBe('idle')
    expect(settleCancelledRequest(previous)).toBe(previous)
    expect(
      trackRequestUpdate(previous, { status: 'success', body: { ok: false } })
        .settled
    ).toBeUndefined()
  })

  test('a failed snapshot fetch is not kept', () => {
    const cache = new Map()
    cache.set('pdf', 'pending')
    expect(cacheSnapshotResult(cache, 'pdf', null)).toBeNull()
    expect(cache.has('pdf')).toBe(false)
    cache.set('pdf', 'pending')
    const hit = { body: { status: 'success' } }
    expect(cacheSnapshotResult(cache, 'pdf', hit)).toBe(hit)
    expect(cache.get('pdf')).toBe('pending')
  })

  test('a bundled snapshot miss stays on the snapshot', () => {
    const hit = { body: { status: 'success' }, apiUrl: 'https://api.test/a' }
    expect(
      bundledSnapshotOutcome({
        id: 1,
        currentId: 2,
        cached: hit,
        apiUrl: hit.apiUrl
      })
    ).toBe('stale')
    expect(
      bundledSnapshotOutcome({
        id: 1,
        currentId: 1,
        cached: hit,
        apiUrl: hit.apiUrl
      })
    ).toBe('hit')
    expect(
      bundledSnapshotOutcome({
        id: 1,
        currentId: 1,
        cached: null,
        apiUrl: hit.apiUrl
      })
    ).toBe('miss')
    expect(
      bundledSnapshotOutcome({
        id: 1,
        currentId: 1,
        cached: { apiUrl: hit.apiUrl },
        apiUrl: hit.apiUrl
      })
    ).toBe('miss')
    expect(
      bundledSnapshotOutcome({
        id: 1,
        currentId: 1,
        cached: hit,
        apiUrl: 'https://api.test/b'
      })
    ).toBe('miss')

    const source = read('src/components/pages/home/hero/use-run-request.js')
    const branch = source.slice(
      source.indexOf('bundledSnapshotOutcome'),
      source.indexOf('microlink.request')
    )
    expect(branch).toContain("outcome === 'stale'")
    expect(branch).toContain("outcome === 'hit'")
    expect(branch).toContain("outcome === 'miss'")
    expect(branch).toContain("status: 'error'")
    expect(branch).toContain('return')
  })

  test('a pending snapshot publishes loading, and a replaced one does not', () => {
    expect(LOADING_DELAY_MS).toBe(150)
    const published = []
    armLoading(
      1,
      () => 1,
      req => published.push(req),
      { status: 'loading' },
      run => run()
    )
    expect(published).toEqual([{ status: 'loading' }])
    published.length = 0
    let current = 1
    armLoading(
      1,
      () => current,
      req => published.push(req),
      { status: 'loading' },
      run => {
        current = 2
        run()
      }
    )
    expect(published).toEqual([])
    const source = read('src/components/pages/home/hero/use-run-request.js')
    const search = source.slice(
      source.indexOf("snapshot.vertical === 'search'"),
      source.indexOf('const opts = REQUEST_OPTS')
    )
    expect(search.indexOf('armLoading(')).toBeGreaterThan(-1)
    expect(search.indexOf('armLoading(')).toBeLessThan(
      search.indexOf('await fetchDemoSnapshot')
    )
    expect(search).toContain('LOADING_DELAY_MS')
    expect(search).toContain('clearTimeout(loadingTimer)')
  })

  test('viewers and product pages keep the floating dock clear', () => {
    expect(read('src/components/pages/home/hero/result-body.js')).toMatch(
      /calc\(\$\{PANEL_HEIGHT\} - \$\{DOCK_CLEARANCE\}\)/
    )
    expect(
      read('src/components/patterns/BrowserToolbar/PreviewBrowser.js')
    ).toContain('pb: DOCK_CLEARANCE')
    expect(
      read('src/components/patterns/BrowserToolbar/CodeSnippets.js')
    ).toContain('bottom: DOCK_CLEARANCE')
    expect(
      read('src/components/patterns/BrowserToolbar/BrowserDetails.js')
    ).toMatch(/\$\{DOCK_CLEARANCE\}/)
    const nav = read('src/components/patterns/BrowserToolbar/chrome.js')
    const slot = nav.slice(
      nav.indexOf('export const NavSlot'),
      nav.indexOf('export const ActionsSlot')
    )
    expect(slot).toContain("display: 'flex'")
    expect(slot).not.toContain("display: ['none'")
    const layout = nav.slice(
      nav.indexOf('export const TOOLBAR_LAYOUT'),
      nav.indexOf('export const DOCK_CLEARANCE')
    )
    expect(layout).toContain("'minmax(0, 1fr) auto'")
    expect(
      read('src/components/patterns/BrowserToolbar/BrowserToolbar.js')
    ).toContain('auto minmax(0, 1fr) auto')
  })
})
