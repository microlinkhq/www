import { ServerLocation } from '@gatsbyjs/reach-router'
import React from 'react'
import { afterEach, describe, expect, test, vi } from 'vitest'

import ToolbarAccountAction from '../../../../../src/components/patterns/Toolbar/ToolbarAccountAction'
import { SIGN_IN_LINK } from '../../../../../src/components/patterns/Toolbar/ToolbarAccountLinks'
import { ATTRIBUTION_STORAGE_KEY } from '../../../../../src/helpers/attribution'
import { mountInFakeDom } from '../../../../utils/fake-dom'
import { renderMarkup } from '../../../../utils/render-markup'

const signInOn = url => (
  <ServerLocation url={url}>
    <ToolbarAccountAction link={SIGN_IN_LINK} ctaLocation='toolbar' />
  </ServerLocation>
)

const visitThatBeganOn = landing => ({
  location: { search: '' },
  localStorage: {
    getItem: key =>
      key === ATTRIBUTION_STORAGE_KEY
        ? JSON.stringify({ landing, first_seen_at: new Date().toISOString() })
        : null,
    removeItem () {}
  }
})

afterEach(() => vi.unstubAllGlobals())

describe('top bar Sign In', () => {
  test('sends the page the visitor is on, after each navigation', async () => {
    const page = await mountInFakeDom(signInOn('/pricing'), {
      window: visitThatBeganOn('/pricing')
    })
    const href = () =>
      page.all(node => node.nodeName === 'A')[0].attributes.href
    const params = () => new URL(href()).searchParams

    expect(params().get('signup_page')).toBe('/pricing')

    await page.rerender(signInOn('/tools/sitemap?url=a#b'))

    expect(href()).toBe(
      'https://dashboard.microlink.io/login?from=/pricing&cta=toolbar:sign-in&signup_page=/tools/sitemap'
    )
    await page.unmount()
  })

  test('sends the current page when nothing about the visit is stored', async () => {
    const page = await mountInFakeDom(signInOn('/tools/sitemap'), {
      window: { location: { search: '' } }
    })
    const [link] = page.all(node => node.nodeName === 'A')

    expect(new URL(link.attributes.href).searchParams.get('signup_page')).toBe(
      '/tools/sitemap'
    )
    await page.unmount()
  })

  test('leaves the page out of the server HTML', () => {
    const markup = renderMarkup(signInOn('/tools/sitemap'))

    expect(markup).toContain('dashboard.microlink.io/login?from=/tools/sitemap')
    expect(markup).not.toContain('signup_page')
  })
})
