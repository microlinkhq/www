import React from 'react'
import { afterEach, describe, expect, test, vi } from 'vitest'

import { decodeEntities } from '../../../../../src/helpers/decode-entities'
import { headingsOf } from '../../../../utils/headings'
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

const modules = import.meta.glob(
  '../../../../../src/pages/tools/website-screenshot/*.js',
  { eager: true }
)

const urlOf = path =>
  path.replace(/^.*\/src\/pages/, '').replace(/(\/index)?\.js$/, '')

const PAGES = Object.entries(modules).map(([path, page]) => [urlOf(path), page])

const heroOf = (url, { default: Page }) => {
  const markup = renderMarkup(<Page />, { url })
  const start = markup.indexOf('id="hero"')
  expect(start).toBeGreaterThan(-1)
  const hero = markup.slice(start, markup.indexOf('</section>', start))
  const [h1, caption] = headingsOf(hero).map(({ text }) => decodeEntities(text))
  return { h1, caption }
}

const titleOf = (url, { Head }) => {
  renderMarkup(<Head />, { url })
  return globalThis.__metaProps.title
}

afterEach(() => {
  delete globalThis.__metaProps
})

test('covers every screenshot tool page', () => {
  expect(PAGES.map(([url]) => url).sort()).toEqual([
    '/tools/website-screenshot',
    '/tools/website-screenshot/animated',
    '/tools/website-screenshot/bulk',
    '/tools/website-screenshot/full-page',
    '/tools/website-screenshot/mobile'
  ])
})

describe.each(PAGES)('%s hero', (url, page) => {
  test('H1 is sentence case and opens the page title', () => {
    const { h1 } = heroOf(url, page)
    expect(h1[0]).toBe(h1[0].toUpperCase())
    expect(h1.slice(1)).toBe(h1.slice(1).toLowerCase())
    const title = titleOf(url, page).toLowerCase()
    expect(`${title} `.startsWith(`${h1.toLowerCase()} `)).toBe(true)
  })

  test('caption is one short sentence without an em dash', () => {
    const { caption } = heroOf(url, page)
    expect(caption.length).toBeLessThanOrEqual(CAPTION_MAX_LENGTH)
    expect(caption.endsWith('.')).toBe(true)
    expect(caption.slice(0, -1)).not.toContain('.')
    expect(caption).not.toContain(EM_DASH)
  })
})
