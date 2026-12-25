import React from 'react'
import { afterEach, describe, expect, test, vi } from 'vitest'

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
vi.mock('components/pages/pricing/book-call', () => ({ default: () => null }))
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

  test('follows the plans', () => {
    const ids = [...html.matchAll(/<section[^>]*id="([^"]+)"/g)]
    expect(ids.map(([, id]) => id)).toEqual(['pricing-plans', 'testimonials'])
  })

  test('outlines each card softly', () => {
    const [card] = html.match(/<figure[^>]*>/)
    expect(styleOf(card, css, 'border-color')).toBe(colors.black10)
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
