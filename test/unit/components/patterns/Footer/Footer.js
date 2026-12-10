import { describe, expect, test, vi } from 'vitest'
import React from 'react'

import { renderMarkup } from '../../../../utils/render-markup'
import Footer from '../../../../../src/components/patterns/Footer/Footer'

vi.mock('helpers/template', () => ({
  template: value => value
}))

describe('footer', () => {
  test('links Featured on to the featured page', () => {
    const html = renderMarkup(<Footer />)

    expect(html).toMatch(/href="\/featured"[^>]*>Featured on</)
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
