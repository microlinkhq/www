import { describe, expect, test } from 'vitest'

import {
  RUNTIME_RENDERER,
  RUNTIME_RENDERER_TW
} from '../../../../../src/components/pages/builder/generators'
import {
  buildCardHtml,
  CARD_VARIANTS,
  DEFAULT_CONFIG,
  imageLogoFallbackAttr,
  resolveStyle
} from '../../../../../src/helpers/link-card'

const evaluate = (source, name) =>
  // eslint-disable-next-line no-new-func
  new Function(`${source}\nreturn ${name}`)()

const renderCard = evaluate(RUNTIME_RENDERER, 'renderCard')

const snippetHtml = (data, config) =>
  renderCard(
    data,
    JSON.parse(
      JSON.stringify({ ...resolveStyle(config), variant: config.variant })
    )
  )

const FULL = {
  url: 'https://example.com/post?a=1&b="2"',
  title: `Tom's <guide> & "notes" ${'word '.repeat(40)}`,
  description: `A <b> & "quoted" summary ${'lorem ipsum '.repeat(30)}`,
  publisher: 'Example & Co',
  author: 'Ada <Lovelace>',
  date: '2024-03-02T12:00:00Z',
  image: { url: 'https://example.com/i.png?a=1&b=2', palette: ['#112233'] },
  logo: { url: 'https://example.com/logo.png?a=1&b=2' }
}

const DATA = {
  full: FULL,
  bare: { url: 'https://example.com' },
  invalidDate: { ...FULL, date: 'soon' },
  withoutLogo: { ...FULL, logo: undefined },
  quotedLogo: {
    ...FULL,
    logo: { url: "https://example.com/it's\\logo.png" }
  },
  withoutImage: { ...FULL, image: undefined },
  unbrokenTitle: { ...FULL, title: 'x'.repeat(200) }
}

const elements = value =>
  Object.fromEntries(
    Object.keys(DEFAULT_CONFIG.elements).map(key => [key, value])
  )

const CONFIGS = {
  defaults: {},
  everything: { elements: elements(true) },
  nothing: { elements: elements(false) },
  metaAfter: { elements: elements(true), metaBefore: false },
  styled: {
    elements: elements(true),
    theme: 'dark',
    fontBase: 'mono',
    fontWeight: 'bold',
    shadow: 'large',
    border: 3,
    radius: 0
  },
  sized: { width: 600, height: 240, imagePosition: 'right', shadow: 'none' }
}

describe('the renderer pasted into builder snippets', () => {
  for (const { id } of CARD_VARIANTS) {
    for (const [configName, overrides] of Object.entries(CONFIGS)) {
      test(`draws the same ${id} card as the site (${configName})`, () => {
        const config = { ...DEFAULT_CONFIG, ...overrides, variant: id }
        for (const data of Object.values(DATA)) {
          expect(snippetHtml(data, config)).toBe(buildCardHtml(data, config))
        }
      })
    }
  }
})

const decodeAttribute = value =>
  value
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, '&')

const sourceAfterError = attribute => {
  const image = { style: {} }
  const [, handler] = attribute.match(/^onerror="([^"]*)"/)
  // eslint-disable-next-line no-new-func
  new Function(decodeAttribute(handler)).call(image)
  return image.src
}

describe('the logo shown when the card image fails', () => {
  const RENDERERS = {
    site: imageLogoFallbackAttr,
    snippet: evaluate(RUNTIME_RENDERER, 'logoFallbackAttr'),
    'tailwind snippet': evaluate(RUNTIME_RENDERER_TW, 'logoFallbackAttr')
  }

  const LOGOS = {
    'a plain URL': ['https://a.com/x.png?b=1', 'https://a.com/x.png?b=1'],
    'a quote': ["https://a.com/it's.png", 'https://a.com/it%27s.png'],
    'a trailing backslash': ['https://a.com/x?b=\\', 'https://a.com/x?b=%5C'],
    'a line break': ['https://a.com/x\r\ny', 'https://a.com/x%0D%0Ay']
  }

  for (const [renderer, attributeOf] of Object.entries(RENDERERS)) {
    for (const [name, [url, src]] of Object.entries(LOGOS)) {
      test(`${renderer}: loads ${name} as one URL`, () => {
        expect(sourceAfterError(attributeOf(url))).toBe(src)
      })
    }
  }
})
