import React from 'react'
import { afterEach, describe, expect, test, vi } from 'vitest'

import { htmlToMarkdown } from '../../../src/helpers/html-to-markdown'
import { getCustomer } from '../../../src/components/patterns/CustomerStory/customers'
import PricingPage from '../../../src/pages/pricing'
import { colors } from '../../../src/theme'
import { mountInFakeDom } from '../../utils/fake-dom'
import { renderStyles, styleOf } from '../../utils/render-styles'

vi.mock('components/pages/pricing/testimonials', () =>
  import('components/pages/pricing/testimonials.js?css-prop')
)
vi.mock('components/patterns/Layout', () => ({
  default: ({ children }) => <main>{children}</main>
}))
vi.mock('components/patterns/DashedGridOverlay', () => ({
  DashedGridOverlay: () => null
}))
vi.mock('components/patterns/Plans/Plans', () => ({
  default: () => <section id='pricing-plans' />
}))
vi.mock('components/pages/pricing/hero', () => ({ default: () => null }))
vi.mock('components/pages/pricing/book-call', () => ({
  default: () => <section id='book-call' />
}))
vi.mock('components/pages/pricing/comparison', () => ({ default: () => null }))
vi.mock('components/pages/pricing/build-vs-buy', () => ({
  default: () => null
}))
vi.mock('components/pages/pricing/capabilities', () => ({
  default: () => null
}))
vi.mock('components/pages/pricing/cta', () => ({ default: () => null }))
vi.mock('components/pages/pricing/faq', () => ({
  default: () => null,
  FAQ_SCHEMA: {}
}))

const QUOTED = ['mymahi', 'r-advertising', 'techtailors'].map(getCustomer)

afterEach(() => vi.unstubAllGlobals())

describe('pricing page testimonials', () => {
  const { html, css } = renderStyles(<PricingPage />, { url: '/pricing' })
  const [section] = html.match(/<section[^>]*id="testimonials"[^>]*>/)

  test('shows the section', () => {
    expect(styleOf(section, css, 'display')).not.toBe('none')
  })

  test('sits between the plans and the call booking', () => {
    const ids = [...html.matchAll(/<section[^>]*id="([^"]+)"/g)]
    expect(ids.map(([, id]) => id)).toEqual([
      'pricing-plans',
      'testimonials',
      'book-call'
    ])
  })

  test('outlines each card softly', () => {
    const [card] = html.match(/<figure[^>]*>/)
    expect(styleOf(card, css, 'border-color')).toBe(colors.black10)
  })

  test('leaves the photos out of the Markdown version', () => {
    const markdown = htmlToMarkdown({
      html,
      selectors: ['main'],
      url: 'https://microlink.io/pricing'
    })

    expect(markdown).toContain(`> ${QUOTED[0].quote}`)
    expect(markdown).not.toContain('![')
  })

  test('quotes published customer stories word for word', async () => {
    const dom = await mountInFakeDom(<PricingPage />)
    const textOf = name =>
      dom.all(node => node.nodeName === name).map(node => node.textContent)
    const avatars = dom
      .all(node => node.nodeName === 'IMG')
      .map(node => node.attributes.src)

    expect(textOf('BLOCKQUOTE')).toEqual(QUOTED.map(({ quote }) => quote))
    expect(textOf('FIGCAPTION')).toEqual(
      QUOTED.map(({ author, role, name }) => `${author}${role} · ${name}`)
    )
    expect(avatars).toEqual(QUOTED.map(({ avatar }) => avatar))
    await dom.unmount()
  })
})
