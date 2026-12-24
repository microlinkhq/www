import React from 'react'
import { describe, expect, test, vi } from 'vitest'

import { renderStyles } from '../../../utils/render-styles'
import { renderMarkup, textOf } from '../../../utils/render-markup'
import { SpeedBand } from '../../../../src/components/patterns/SpeedBand'
import { BRAND_BAND } from '../../../../src/components/patterns/Timings'
import { METADATA_BAND } from '../../../../src/components/pages/metadata/shared'
import theme from '../../../../src/theme'

vi.mock('components/hook/use-healthcheck', () => ({
  useHealthcheck: () => ({
    meta: { p95_pretty: '1.1s' },
    screenshot: { p95_pretty: '2.2s' },
    pdf: { p95_pretty: '3.3s' }
  })
}))

vi.mock('components/patterns/ArrowLink', () => ({
  default: ({ href, children }) => <a href={href}>{children}</a>
}))

const BANDS = [
  {
    page: 'screenshot',
    accent: BRAND_BAND,
    file: 'benchmark',
    name: 'Benchmark',
    id: 'benchmark',
    href: '/benchmarks/screenshot-api',
    title: /^The fastest screenshot API [\d.]+× faster than the next fastest /,
    caption: 'Average cold capture across'
  },
  {
    page: 'metadata',
    accent: METADATA_BAND,
    file: 'benchmark',
    name: 'Benchmark',
    id: 'benchmark',
    href: '/docs/guides/metadata',
    title:
      /^The most complete website metadata API built for production workloads /,
    caption: 'Six metadata sources merged into one JSON response.'
  },
  {
    page: 'pdf',
    accent: BRAND_BAND,
    file: 'price-per-document',
    name: 'PricePerDocument',
    id: 'price-per-document',
    href: '/blog/best-html-to-pdf-apis',
    title: /^One request per PDF whatever it weighs /,
    caption: 'A one-page receipt and a photo-heavy report count the same.'
  }
]

const STREAK_TOPS = [
  '12%',
  '17%',
  '22%',
  '32%',
  '37%',
  '42%',
  '47%',
  '52%',
  '57%',
  '62%',
  '67%',
  '77%'
]

describe('product speed bands', () => {
  test.each(BANDS)(
    '/$page shows its own copy over the streaks',
    async ({ page, file, name, id, href, title, caption }) => {
      const { [name]: Band } = await import(
        `../../../../src/components/pages/${page}/${file}.js`
      )
      const { html, css } = renderStyles(<Band />)
      const text = textOf(html)
        .replace(/\u00a0/g, ' ')
        .trim()

      expect(html).toContain(`<section id="${id}"`)
      expect(html).toContain(`href="${href}"`)
      expect(text).toMatch(title)
      expect(text).toContain(caption)
      expect(
        Array.from(css.matchAll(/[{;]top:(\d+%)/g), ([, top]) => top).sort()
      ).toEqual(STREAK_TOPS)
    }
  )

  test.each(BANDS)(
    '/$page paints its own gradient',
    async ({ page, file, name, accent }) => {
      const { [name]: Band } = await import(
        `../../../../src/components/pages/${page}/${file}.js`
      )
      const section = SpeedBand(Band().props)
      expect(section.props.css({ theme }).backgroundImage).toBe(accent)
    }
  )
})

const TIMING_PAGES = [
  ['screenshot', 'Get a web snapshot back', '2.2'],
  ['markdown', 'Get clean Markdown back', '1.1'],
  ['metadata', 'Get the metadata back', '1.1'],
  ['pdf', 'Get a PDF back', '3.3']
]

describe('product timings band', () => {
  test.each(TIMING_PAGES)(
    '/%s shows the P95 of its own product',
    async (page, outcome, p95) => {
      const { Timings } = await import(
        `../../../../src/components/pages/${page}/timings.js`
      )
      const html = renderMarkup(<Timings timingHistory={[]} />)

      expect(html).toContain('id="timings"')
      expect(textOf(html).trim()).toBe(
        `Send the URL ${outcome} ${p95} secs P95 cold response — loading… 99.9 % SLA on paid plans`
      )
    }
  )
})
