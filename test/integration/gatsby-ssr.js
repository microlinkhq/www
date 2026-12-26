import { createRequire } from 'node:module'
import fs from 'node:fs'
import path from 'node:path'
import vm from 'node:vm'
import { transform } from 'sucrase'
import { afterEach, describe, expect, test, vi } from 'vitest'

import { PASTED_LINK_KEYS, updateConsent } from '../../src/helpers/gtag.js'

const require = createRequire(path.join(process.cwd(), 'gatsby-ssr.js'))

const headComponents = () => {
  const { code } = transform(
    fs.readFileSync(path.join(process.cwd(), 'gatsby-ssr.js'), 'utf8'),
    { transforms: ['jsx'] }
  )
  const exports = {}
  vm.compileFunction(code, ['exports', 'require'])(exports, require)
  const head = []
  exports.onRenderBody({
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

const commandsSentToGtag = ({
  localStorage = storage(),
  href = 'https://microlink.io/',
  referrer = ''
} = {}) => {
  const script = headComponents().find(({ key }) => key === 'gtag-init')
  const browser = vm.createContext({
    localStorage,
    URL,
    location: { href },
    document: { referrer }
  })
  browser.window = vm.runInContext('globalThis', browser)
  vm.runInContext(script.props.dangerouslySetInnerHTML.__html, browser)
  return browser.window.dataLayer.map(command => Array.from(command))
}

const consentSentToGtag = localStorage => {
  const [[, , consent]] = commandsSentToGtag({ localStorage })
  return consent.analytics_storage
}

const shareQueryKeys = () => {
  const source = path.join(process.cwd(), 'src')
  return fs
    .readdirSync(source, { recursive: true })
    .filter(file => file.endsWith('.js'))
    .flatMap(file =>
      Array.from(
        fs
          .readFileSync(path.join(source, file), 'utf8')
          .matchAll(/SHARE_QUERY_KEY = '([^']+)'/g),
        ([, key]) => key
      )
    )
}

const addressSentToGtag = page => {
  const commands = commandsSentToGtag(page)
  const index = commands.findIndex(
    ([name, values]) => name === 'set' && 'page_location' in Object(values)
  )
  const firstConfig = commands.findIndex(([name]) => name === 'config')
  expect(index).toBeLessThan(firstConfig)
  return commands[index][1]
}

afterEach(() => vi.unstubAllGlobals())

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

describe('the address the page starts with', () => {
  test.each(['url', 'q'])('leaves out the link pasted in %s', key => {
    const pasted = `${key}=${encodeURIComponent('https://a.com/?token=1')}`
    const { page_location: location, page_referrer: referrer } =
      addressSentToGtag({
        href: `https://microlink.io/tools/sitemap?utm_source=news&${pasted}`,
        referrer: `https://microlink.io/pdf?${pasted}&product=pdf`
      })
    expect(location).toBe('https://microlink.io/tools/sitemap?utm_source=news')
    expect(referrer).toBe('https://microlink.io/pdf?product=pdf')
  })

  test('knows every key a share link writes typed text under', () => {
    const keys = shareQueryKeys()
    expect(keys.length).toBeGreaterThan(0)
    expect(PASTED_LINK_KEYS).toEqual(expect.arrayContaining(keys))
  })

  test('keeps an address with no pasted link as it was written', () => {
    const href = 'https://microlink.io/pdf?palette&utm_term=web%20api&gclid=a~b'
    const { page_location: location, page_referrer: referrer } =
      addressSentToGtag({ href, referrer: href })
    expect(location).toBe(href)
    expect(referrer).toBe(href)
  })

  test('has no referrer on a direct visit', () => {
    expect(addressSentToGtag({}).page_referrer).toBeUndefined()
  })
})
