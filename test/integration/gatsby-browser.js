import { createRequire } from 'node:module'
import fs from 'node:fs'
import path from 'node:path'
import vm from 'node:vm'
import { afterEach, describe, expect, test, vi } from 'vitest'

import { PASTED_LINK_KEYS, withoutPastedLinks } from '../../src/helpers/gtag.js'

const ENTRY = path.join(process.cwd(), 'gatsby-browser.js')
const require = createRequire(ENTRY)

const loadEntry = () => {
  const exports = {}
  const load = id =>
    id === './src/helpers/gtag'
      ? { PASTED_LINK_KEYS, withoutPastedLinks }
      : id.startsWith('./') || id === 'gatsby'
        ? {}
        : require(id)
  vm.compileFunction(fs.readFileSync(ENTRY, 'utf8'), ['exports', 'require'])(
    exports,
    load
  )
  return exports
}

const { onRouteUpdate } = loadEntry()
const home = new URL('https://microlink.io/')

const visit = (href, prevLocation = home) => {
  const gtag = vi.fn()
  vi.stubGlobal('window', { gtag })
  onRouteUpdate({ location: new URL(href), prevLocation })
  return gtag.mock.calls
}

afterEach(() => vi.unstubAllGlobals())

describe('the page view of a route change', () => {
  test.each(['url', 'q'])('leaves out the link pasted in %s', key => {
    const pasted = encodeURIComponent('https://a.com/?token=1')
    expect(
      visit(`https://microlink.io/tools/x?${key}=${pasted}&theme=dark#faq`)
    ).toEqual([
      ['set', { page_location: 'https://microlink.io/tools/x?theme=dark#faq' }],
      ['event', 'page_view', { page_path: '/tools/x?theme=dark#faq' }]
    ])
  })

  test('is not sent on the first load, which the tag counts itself', () => {
    expect(visit('https://microlink.io/pdf', null)).toEqual([])
  })

  test('is skipped when the tag did not load', () => {
    vi.stubGlobal('window', {})
    expect(() =>
      onRouteUpdate({ location: home, prevLocation: home })
    ).not.toThrow()
  })
})
