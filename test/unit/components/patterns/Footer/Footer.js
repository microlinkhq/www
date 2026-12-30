import { describe, expect, test, vi } from 'vitest'
import React from 'react'

import { renderMarkup } from '../../../../utils/render-markup'
import { FEATURES } from '../../../../../src/components/patterns/FeatureStory/features'
import Footer from '../../../../../src/components/patterns/Footer/Footer'

vi.mock('helpers/template', () => ({
  template: value => value
}))

describe('footer', () => {
  test('links Featured on to the featured page', () => {
    const html = renderMarkup(<Footer />)

    expect(html).toMatch(/href="\/featured"[^>]*>Featured on</)
  })

  test('links every feature once, scraping with the products', () => {
    const html = renderMarkup(<Footer />)

    FEATURES.filter(({ slug }) => slug !== 'scraping').forEach(({ slug }) => {
      expect(html.split(`href="/features/${slug}"`), slug).toHaveLength(2)
    })
    expect(html.split('href="/scraping"')).toHaveLength(2)
    expect(html).toMatch(/href="\/scraping"[^>]*>Web Scraping</)
    expect(html).toMatch(/href="\/crawl"[^>]*>Crawl</)
  })

  test('links Nodebox next to the other hosted tools', () => {
    const html = renderMarkup(<Footer />)

    expect(html).toContain('href="https://nodebox.microlink.io"')
    expect(html).toContain('href="https://geolocation.microlink.io"')
    expect(html).toContain('>Nodebox<')
  })

  test('links every trust page agents check before recommending us', () => {
    const html = renderMarkup(<Footer />)

    for (const [href, label] of [
      ['/about', 'About'],
      ['/contact', 'Contact'],
      ['/privacy', 'Privacy policy'],
      ['/terms', 'Terms of service']
    ]) {
      expect(html).toMatch(new RegExp(`href="${href}"[^>]*>${label}<`))
    }
  })
})
