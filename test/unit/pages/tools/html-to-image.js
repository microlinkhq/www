import React from 'react'
import { afterEach, describe, expect, test, vi } from 'vitest'

import HtmlToImagePage, {
  Head
} from '../../../../src/pages/tools/html-to-image'
import { STEPS } from '../../../../src/components/pages/html-to-image/how-it-works'
import {
  presetFor,
  SIZE_PRESETS
} from '../../../../src/components/pages/html-to-image/shared'
import {
  findTool,
  TOOLS
} from '../../../../src/components/patterns/Tools/toolCatalog'
import { TEMPLATES } from '../../../../src/components/pages/html-to-image/templates'
import { decodeEntities } from '../../../../src/helpers/decode-entities'
import { fullTitle } from '../../../../src/helpers/full-title'
import { renderMarkup } from '../../../utils/render-markup'

vi.mock('components/patterns/Layout', () => ({
  default: ({ children }) => children
}))
vi.mock('helpers/gtag', () => ({ trackEvent: () => {} }))
vi.mock('components/elements/Meta/Meta', () => ({
  default: props => {
    globalThis.__metaProps = props
    return null
  }
}))
vi.mock(
  'components/patterns/MultiCodeEditor/MultiCodeEditorInteractive',
  () => ({
    default: ({ mqlCode }) => <pre data-mql>{JSON.stringify(mqlCode)}</pre>
  })
)

const PAGE_URL = '/tools/html-to-image'
const CONTACT_QUESTION = 'Other questions?'
const EM_DASH = '—'
const TITLE_MAX_LENGTH = 60
const SITE_NAME = 'Microlink'

const textOf = html =>
  decodeEntities(html.replace(/<[^>]+>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim()

const metaProps = () => {
  renderMarkup(<Head />, { url: PAGE_URL })
  return globalThis.__metaProps
}

const schemaOf = type =>
  metaProps().structured.find(node => node['@type'] === type)

const pageMarkup = () => renderMarkup(<HtmlToImagePage />, { url: PAGE_URL })

const faqSection = markup => {
  const start = markup.indexOf('id="faq"')
  expect(start).toBeGreaterThan(-1)
  return markup.slice(start)
}

const visibleQuestions = markup =>
  [...faqSection(markup).matchAll(/<h3[^>]*>(.*?)<\/h3>/gs)].map(([, inner]) =>
    textOf(inner)
  )

afterEach(() => {
  delete globalThis.__metaProps
})

describe('html to image page', () => {
  test('the title names the query and fits the search result', () => {
    const { title, noSuffix } = metaProps()
    const rendered = fullTitle({ title, name: SITE_NAME, noSuffix })
    expect(rendered).toBe(
      'HTML to Image: Free HTML to PNG or JPG Converter - Microlink'
    )
    expect(rendered.length).toBeLessThanOrEqual(TITLE_MAX_LENGTH)
  })

  test('the hero heading is the query', () => {
    expect(pageMarkup()).toMatch(/<h1[^>]*>HTML to image converter<\/h1>/)
  })

  test('FAQ schema lists every visible question except the contact one', () => {
    const schemaNames = schemaOf('FAQPage').mainEntity.map(({ name }) => name)
    const rendered = visibleQuestions(pageMarkup())
    expect(rendered).toContain(CONTACT_QUESTION)
    expect(schemaNames).toEqual(rendered.filter(q => q !== CONTACT_QUESTION))
  })

  test('HowTo schema follows the steps shown on the page', () => {
    const steps = schemaOf('HowTo').step.map(({ name }) => name)
    expect(steps).toEqual(STEPS.map(({ title }) => title))
    const markup = textOf(pageMarkup()).toLowerCase()
    for (const name of steps) expect(markup).toContain(name.toLowerCase())
  })

  test('the tool renders an editor beside a live preview, with one generate action', () => {
    const markup = pageMarkup()
    expect(markup).toContain('title="Live preview of your HTML"')
    expect(markup).toContain('sandbox="allow-scripts"')
    expect(markup).toMatch(
      /<textarea[^>]*id="html-to-image-source"[^>]*aria-label="HTML and CSS"/
    )
    const buttons = markup.match(/<button[^>]*>.*?<\/button>/gs) ?? []
    expect(
      buttons.filter(button => /Generate/.test(textOf(button)))
    ).toHaveLength(1)
  })

  test('the template menu lists every template and each setting has a name', () => {
    const markup = pageMarkup()
    for (const label of ['Social card', 'Quote', 'Receipt']) {
      expect(markup).toMatch(new RegExp(`<option[^>]*>${label}</option>`))
    }
    const controls = markup.match(/<(select|input)\b[^>]*>/g) ?? []
    expect(controls.length).toBeGreaterThanOrEqual(5)
    for (const control of controls) {
      expect(control).toMatch(
        /aria-label="[^"]+"|aria-labelledby="[^"]+"|type="checkbox"/
      )
    }
    expect(markup).toMatch(
      /<label[^>]*><input type="checkbox"[^>]*\/>Fit height<\/label>/
    )
  })

  test('previews stay hidden until their frame is measured', () => {
    const iframes = pageMarkup().match(/<iframe\b[^>]*>/g) ?? []
    expect(iframes).toHaveLength(1 + TEMPLATES.length)
    for (const iframe of iframes) {
      expect(iframe).toContain('visibility:hidden')
    }
  })

  test('the gallery links every template into the tool', () => {
    const markup = pageMarkup()
    const start = markup.indexOf('id="templates"')
    expect(start).toBeGreaterThan(-1)
    const gallery = markup.slice(start, markup.indexOf('</section>', start))
    expect(gallery).toMatch(/<h2[^>]*>Open Graph image templates<\/h2>/)
    for (const { value, label } of TEMPLATES) {
      expect(gallery).toContain(
        `href="/tools/html-to-image?template=${value}#tool"`
      )
      expect(textOf(gallery)).toContain(label)
    }
  })

  test('the sizes table lists every preset with its pixels, ratio and use', () => {
    const markup = pageMarkup()
    const start = markup.indexOf('id="sizes"')
    expect(start).toBeGreaterThan(-1)
    const table = markup.slice(start, markup.indexOf('</table>', start))
    expect(table).toMatch(/<h2[^>]*>Social media image sizes<\/h2>/)
    expect(table.match(/<th[^>]*scope="row"/g)).toHaveLength(
      SIZE_PRESETS.length
    )
    expect(textOf(table)).toContain('1,200 × 630 1.9:1')
    for (const { label, use } of SIZE_PRESETS) {
      expect(textOf(table)).toContain(label)
      expect(textOf(table)).toContain(use)
    }
  })

  test('the title and description name the formats people search for', () => {
    const { title, description } = metaProps()
    expect(title).toMatch(/HTML to Image/)
    expect(title).toMatch(/PNG/)
    expect(title).toMatch(/JPG/)
    expect(description).toMatch(/Open Graph/)
  })

  test('the size menu offers the social presets and starts on Open Graph', () => {
    const markup = pageMarkup()
    const menu = markup.match(
      /<select[^>]*aria-label="Image size"[^>]*>(.*?)<\/select>/s
    )
    expect(menu).not.toBeNull()
    for (const { label, width, height } of SIZE_PRESETS) {
      expect(textOf(menu[1])).toContain(`${label} · ${width} × ${height}`)
    }
    expect(menu[1]).not.toContain('Custom')
    expect(markup).not.toMatch(/aria-label="Width in pixels"/)
  })

  test('every template size is a preset, so the menu never shows Custom on load', () => {
    for (const { options } of TEMPLATES) {
      expect(presetFor(options)).toBeDefined()
    }
    expect(presetFor({ width: 600, height: 400 })).toBeUndefined()
  })

  test('the API example embeds a screenshot filled from its url, with no script tag the firewall blocks', () => {
    const example = JSON.parse(
      decodeEntities(
        pageMarkup()
          .split('id="api"')[1]
          .match(/<pre data-mql[^>]*>(.*?)<\/pre>/s)[1]
      )
    )
    expect(example.scripts).not.toMatch(/<script/i)
    expect(example.scripts).toContain('location.search')
    expect(new URL(example.url).searchParams.get('title')).toBeTruthy()
    expect(example).toMatchObject({ screenshot: true, embed: 'screenshot.url' })
  })

  test('the tool offers an image URL panel with a field per template variable', () => {
    const markup = pageMarkup()
    expect(markup).toContain('Generate it on demand')
    for (const name of Object.keys(TEMPLATES[0].variables)) {
      expect(markup).toMatch(new RegExp(`<input[^>]*name="${name}"`))
    }
  })

  test('the API section links to the Screenshot API product page', () => {
    expect(pageMarkup().split('id="api"')[1]).toMatch(
      /<a[^>]*href="\/screenshot"[^>]*>Screenshot API<\/a>/
    )
  })

  test('the tools index promises the same formats as the tool', () => {
    const images = TOOLS.find(({ category }) => category === 'Images')
    const copy = `${images.description} ${findTool(PAGE_URL).description}`
    expect(copy).toMatch(/PNG or JPG/)
    expect(copy).not.toMatch(/webp/i)
  })

  test('no WebP is promised anywhere, since the screenshot API cannot encode it', () => {
    const { title, description, structured } = metaProps()
    expect(textOf(pageMarkup())).not.toMatch(/webp/i)
    expect(`${title} ${description}`).not.toMatch(/webp/i)
    expect(JSON.stringify(structured)).not.toMatch(/webp/i)
  })

  test('the tool section can take focus after a template is chosen', () => {
    expect(pageMarkup()).toContain('id="tool" tabindex="-1"')
  })

  test('no em dash in the page copy, title, description or schema', () => {
    const { title, description, structured } = metaProps()
    expect(textOf(pageMarkup())).not.toContain(EM_DASH)
    expect(`${title} ${description}`).not.toContain(EM_DASH)
    expect(JSON.stringify(structured)).not.toContain(EM_DASH)
  })
})
