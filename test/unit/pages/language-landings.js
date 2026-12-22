import { isValidElement } from 'react'
import { describe, expect, test, vi } from 'vitest'

import { LANGUAGES } from '../../../src/components/patterns/LangLandings'
import toPlainText from '../../../src/components/patterns/Faq/to-plain-text'

vi.mock('components/patterns/Layout', () => ({
  default: ({ children }) => children
}))

const PRODUCTS = ['screenshot', 'markdown', 'html', 'metadata', 'pdf']
const CONFIGS = import.meta.glob(
  '../../../src/components/pages/*/lang/config/*.js'
)
const PAGES = import.meta.glob(
  '../../../src/pages/{screenshot,markdown,html,metadata,pdf}/*.js'
)

const SITE_URL = 'https://microlink.io'

const LANDINGS = PRODUCTS.flatMap(product =>
  LANGUAGES.map(({ lang, label }) => ({
    lang,
    label,
    href: `/${product}/${lang}`
  }))
)

const SECTIONS = {
  meta: ['title', 'description', 'structured'],
  hero: ['title', 'subtitle', 'primaryCta', 'secondaryCta'],
  quickstart: ['title', 'caption', 'steps'],
  framework: ['title', 'caption', 'examples'],
  comparison: ['title', 'caption', 'columns'],
  features: ['title', 'caption', 'items'],
  tool: ['title', 'caption', 'cta'],
  faq: ['title', 'caption', 'questions'],
  cta: ['title', 'caption', 'primary', 'secondary', 'badges']
}

const loadConfig = href => {
  const [, product, lang] = href.split('/')
  return CONFIGS[
    `../../../src/components/pages/${product}/lang/config/${lang}.js`
  ]().then(module => module.default)
}

const loadPage = href => PAGES[`../../../src/pages${href}.js`]()

const leaves = (node, path = '') =>
  isValidElement(node) || node === null || typeof node !== 'object'
    ? [[path, toPlainText(node)]]
    : Object.entries(node).flatMap(([key, value]) =>
      leaves(value, `${path}.${key}`)
    )

const isBlank = text => text === '' || /undefined|\[object/.test(text)

describe('language landings', () => {
  test('every registry entry has a page and a config, and none is unlisted', () => {
    const hrefs = LANDINGS.map(({ href }) => href).sort()
    expect(
      Object.keys(PAGES).map(file => file.match(/src\/pages(.+)\.js$/)[1])
    ).toEqual(hrefs)
    expect(
      Object.keys(CONFIGS)
        .map(file => file.match(/pages\/(.+)\/lang\/config\/(.+)\.js$/))
        .map(([, product, lang]) => `/${product}/${lang}`)
    ).toEqual(hrefs)
  })

  test.each(LANDINGS)(
    '$href renders its own config',
    async ({ lang, label, href }) => {
      const [page, config] = await Promise.all([
        loadPage(href),
        loadConfig(href)
      ])
      expect(config).toMatchObject({ lang, label })
      expect(page.default().props.config).toBe(config)
      expect(page.Head().props.config).toBe(config)
    }
  )

  test.each(LANDINGS)('$href has a complete config', async ({ href }) => {
    const config = await loadConfig(href)
    for (const [section, fields] of Object.entries(SECTIONS)) {
      expect(Object.keys(config[section]), section).toEqual(
        expect.arrayContaining(fields)
      )
    }
    expect(leaves(config).filter(([, text]) => isBlank(text))).toEqual([])
    expect(config.quickstart.steps).toHaveLength(4)
    expect(config.framework.examples.length).toBeGreaterThanOrEqual(4)
    expect(config.comparison.columns.map(({ tone }) => tone)).toEqual([
      'negative',
      'positive'
    ])
    expect(config.features.items).toHaveLength(9)
    expect(config.faq.questions.length).toBeGreaterThanOrEqual(6)
  })

  test.each(LANDINGS)(
    '$href points its links, schema and signups at itself',
    async ({ label, href }) => {
      const config = await loadConfig(href)
      const [, product, lang] = href.split('/')
      const [article, breadcrumb, howTo] = config.meta.structured
      const url = `${SITE_URL}${href}`

      expect(article.url).toBe(url)
      expect(article.about.url).toBe(`${SITE_URL}/${product}`)
      expect(breadcrumb.itemListElement.map(({ item }) => item)).toEqual([
        SITE_URL,
        `${SITE_URL}/${product}`,
        url
      ])
      expect(howTo['@id']).toBe(`${url}#howto`)
      expect(config.breadcrumb).toEqual([
        { label: expect.any(String), href: `/${product}` },
        { label }
      ])
      expect(config.hero.primaryCta.cta).toBe(`${product}-${lang}:primary`)
      expect(config.cta.primary.cta).toBe(`${product}-${lang}:footer-cta`)
    }
  )
})
