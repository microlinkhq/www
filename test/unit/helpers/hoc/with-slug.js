import puppeteer from 'puppeteer'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { ServerStyleSheet } from 'styled-components'
import { afterAll, beforeAll, describe, expect, test } from 'vitest'

import { withSlug } from '../../../../src/helpers/hoc/with-slug'

const Heading = withSlug(props => <h3 {...props} />)

const render = element => {
  const sheet = new ServerStyleSheet()
  try {
    const html = renderToStaticMarkup(sheet.collectStyles(element))
    return { html, css: sheet.getStyleTags() }
  } finally {
    sheet.seal()
  }
}

describe('withSlug', () => {
  test('links the heading to its own slug', () => {
    const { html } = render(<Heading>Is there a free tier?</Heading>)
    expect(html).toContain('id="is-there-a-free-tier"')
    expect(html).toContain('href="#is-there-a-free-tier"')
  })

  test('keeps the permalink icon out of line wrapping', () => {
    const { html, css } = render(<Heading>Is there a free tier?</Heading>)
    const permalinkClass = html
      .match(/<span class="([^"]+)"/)[1]
      .split(' ')
      .pop()
    const rule = css.match(new RegExp(`\\.${permalinkClass}\\{([^}]*)\\}`))[1]
    expect(rule).toMatch(/position:absolute/)
    expect(rule).toMatch(/display:none/)
  })

  test('renders plain children when slug is disabled', () => {
    const { html } = render(<Heading slug={false}>Plain</Heading>)
    expect(html).toBe('<h3>Plain</h3>')
  })
})

describe('withSlug in a browser', () => {
  const PHONE_WIDTHS = [360, 390, 412]
  const PHONE_HEIGHT = 844
  const DESKTOP = { width: 1280, height: 900 }
  const NARROW_LETTER = 'i'
  const LONGEST_HEADING = 120
  const BROWSER_START_TIMEOUT = 30_000
  const BROWSER_ARGS = [
    '--no-sandbox',
    '--use-mock-keychain',
    '--password-store=basic'
  ]

  const headingsOfEveryLength = Array.from(
    { length: LONGEST_HEADING },
    (_, index) => (
      <Heading key={index}>{NARROW_LETTER.repeat(index + 1)}</Heading>
    )
  )

  let browser
  let page

  const show = async (element, viewport) => {
    const { html, css } = render(element)
    await page.setViewport(viewport)
    await page.setContent(
      `<!doctype html><style>body{margin:0}h3{overflow-wrap:anywhere}</style>${css}${html}`
    )
  }

  const isIconVisible = () =>
    page.$eval('h3 svg', icon =>
      icon.checkVisibility({ visibilityProperty: true })
    )

  beforeAll(async () => {
    browser = await puppeteer.launch({ args: BROWSER_ARGS })
    page = await browser.newPage()
  }, BROWSER_START_TIMEOUT)

  afterAll(() => browser?.close())

  test.each(PHONE_WIDTHS)(
    'no heading makes a %ipx page scroll sideways',
    async width => {
      await show(<main>{headingsOfEveryLength}</main>, {
        width,
        height: PHONE_HEIGHT
      })
      const pageWidth = await page.evaluate(
        () => document.documentElement.scrollWidth
      )
      expect(pageWidth).toBe(width)
    }
  )

  test('shows the icon while the pointer is on the heading link', async () => {
    await show(<Heading>Is there a free tier?</Heading>, DESKTOP)
    expect(await isIconVisible()).toBe(false)
    await page.hover('h3 a')
    expect(await isIconVisible()).toBe(true)
  })
})
