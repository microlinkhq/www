import React from 'react'
import { afterEach, describe, expect, test, vi } from 'vitest'

import * as animated from '../../../../../src/pages/tools/website-screenshot/animated'
import * as bulk from '../../../../../src/pages/tools/website-screenshot/bulk'
import * as fullPage from '../../../../../src/pages/tools/website-screenshot/full-page'
import * as index from '../../../../../src/pages/tools/website-screenshot/index'
import * as mobile from '../../../../../src/pages/tools/website-screenshot/mobile'
import { renderMarkup } from '../../../../utils/render-markup'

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

const CAPTION_MAX_LENGTH = 80
const EM_DASH = '—'

const PAGES = [
  ['/tools/website-screenshot', index],
  ['/tools/website-screenshot/bulk', bulk],
  ['/tools/website-screenshot/full-page', fullPage],
  ['/tools/website-screenshot/mobile', mobile],
  ['/tools/website-screenshot/animated', animated]
]

const decode = text =>
  text
    .replace(/&quot;/g, '"')
    .replace(/&#x27;/g, "'")
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, '&')

const textOf = html =>
  decode(html.replace(/<[^>]+>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim()

const heroOf = (url, { default: Page }) => {
  const markup = renderMarkup(<Page />, { url })
  const start = markup.indexOf('id="hero"')
  const hero = markup.slice(start, markup.indexOf('</section>', start))
  return {
    h1: textOf(hero.match(/<h1[^>]*>(.*?)<\/h1>/s)[1]),
    caption: textOf(hero.match(/<\/h1>\s*<(h\d)[^>]*>(.*?)<\/\1>/s)[2])
  }
}

const titleOf = (url, { Head }) => {
  renderMarkup(<Head />, { url })
  return globalThis.__metaProps.title
}

afterEach(() => {
  delete globalThis.__metaProps
})

describe.each(PAGES)('%s hero', (url, page) => {
  test('H1 is sentence case and matches the page title', () => {
    const { h1 } = heroOf(url, page)
    expect(h1[0]).toBe(h1[0].toUpperCase())
    expect(h1.slice(1)).toBe(h1.slice(1).toLowerCase())
    expect(h1.toLowerCase()).toBe(titleOf(url, page).toLowerCase())
  })

  test('caption is one short sentence without an em dash', () => {
    const { caption } = heroOf(url, page)
    expect(caption.length).toBeLessThanOrEqual(CAPTION_MAX_LENGTH)
    expect(caption.endsWith('.')).toBe(true)
    expect(caption.slice(0, -1)).not.toContain('.')
    expect(caption).not.toContain(EM_DASH)
  })
})
