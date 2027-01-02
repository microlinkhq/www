import { createRequire } from 'node:module'
import fs from 'node:fs'
import path from 'node:path'
import vm from 'node:vm'
import { renderToStaticMarkup } from 'react-dom/server'
import { transform } from 'sucrase'
import { afterEach, describe, expect, test, vi } from 'vitest'

import { updateConsent } from '../../src/helpers/gtag.js'

const require = createRequire(path.join(process.cwd(), 'gatsby-ssr.js'))

const loadGatsbySsr = () => {
  const { code } = transform(
    fs.readFileSync(path.join(process.cwd(), 'gatsby-ssr.js'), 'utf8'),
    { transforms: ['jsx'] }
  )
  const exports = {}
  vm.compileFunction(code, ['exports', 'require'])(exports, require)
  return exports
}

const headComponents = () => {
  const head = []
  loadGatsbySsr().onRenderBody({
    setHeadComponents: components => head.push(...components),
    setPostBodyComponents: () => {}
  })
  return head
}

const storage = () => {
  const values = new Map()
  return {
    getItem: key => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value)
  }
}

const consentSentToGtag = localStorage => {
  const script = headComponents().find(({ key }) => key === 'gtag-init')
  const browser = vm.createContext({ localStorage })
  browser.window = vm.runInContext('globalThis', browser)
  vm.runInContext(script.props.dangerouslySetInnerHTML.__html, browser)
  const [, , consent] = Array.from(browser.window.dataLayer[0])
  return consent.analytics_storage
}

afterEach(() => vi.unstubAllGlobals())

test('the page loads no Vercel Analytics script', () => {
  const components = []
  const collect = list => components.push(...list)
  loadGatsbySsr().onRenderBody({
    setHeadComponents: collect,
    setPostBodyComponents: collect
  })
  const markup = renderToStaticMarkup(components)
  expect(markup).toContain('googletagmanager.com')
  expect(markup).not.toMatch(/_vercel|vercel-insights/)
})

describe('the page body', () => {
  test('reaches Gatsby without the bytes React leaves unwritten', async () => {
    const { createElement } = require('react')
    const text = 'a'.repeat(600)
    const bodies = []

    for (let extra = 0; extra < 8; extra++) {
      await loadGatsbySsr().replaceRenderer({
        bodyComponent: createElement(
          'main',
          null,
          text,
          text,
          text,
          'd'.repeat(extra),
          '’·'.repeat(150)
        ),
        replaceBodyHTMLString: html => bodies.push(html)
      })
    }

    expect(bodies).toHaveLength(8)
    for (const html of bodies) {
      expect(html).toContain('’·'.repeat(150))
      expect(html).not.toContain('\0')
    }
  })
})

describe('the consent the page starts with', () => {
  test.each(['denied', 'granted'])('follows a visitor who %s it', value => {
    const localStorage = storage()
    vi.stubGlobal('window', { localStorage })
    updateConsent(value)
    expect(consentSentToGtag(localStorage)).toBe(value)
  })

  test('is granted before the visitor answers', () => {
    expect(consentSentToGtag(storage())).toBe('granted')
  })
})
