import fs from 'node:fs'
import path from 'node:path'

import { describe, expect, test } from 'vitest'

const read = relpath =>
  fs.readFileSync(path.join(process.cwd(), relpath), 'utf8')

describe('hero demo request source', () => {
  test('a cached snapshot reports stale, hit, and miss before the live request', () => {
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

  test('the search snapshot arms loading before it reads the saved file', () => {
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
