import React from 'react'
import { describe, expect, test, vi } from 'vitest'

import { renderStyles } from '../../../utils/render-styles'
import { textOf } from '../../../utils/render-markup'

vi.mock('components/patterns/ArrowLink', () => ({
  default: ({ href, children }) => <a href={href}>{children}</a>
}))

const BANDS = [
  {
    page: 'screenshot',
    file: 'benchmark',
    name: 'Benchmark',
    id: 'benchmark',
    href: '/benchmarks/screenshot-api',
    title: /^The fastest screenshot API [\d.]+× faster than the next fastest /,
    caption: 'Average cold capture across'
  },
  {
    page: 'metadata',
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
    file: 'price-per-document',
    name: 'PricePerDocument',
    id: 'price-per-document',
    href: '/blog/best-html-to-pdf-apis',
    title: /^One request per PDF whatever it weighs /,
    caption: 'A one-page receipt and a photo-heavy report cost the same.'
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
})
