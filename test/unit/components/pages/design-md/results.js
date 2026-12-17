import React from 'react'
import { beforeEach, describe, expect, test, vi } from 'vitest'

import { renderMarkup, textOf } from '../../../../utils/render-markup'
import { Results } from '../../../../../src/components/pages/design-md/results'
import stripe from '../../../../utils/fixtures/brand/stripe.com.json'
import linear from '../../../../utils/fixtures/brand/linear.app.json'
import vercel from '../../../../../src/components/pages/design-md/example/light.json'
import airbnb from '../../../../utils/fixtures/brand/airbnb.com.json'
import spotify from '../../../../utils/fixtures/brand/spotify.com.json'

const query = vi.hoisted(() => ({ current: {} }))
vi.mock('components/hook/use-query-state', () => ({
  useQueryState: () => [query.current, () => {}]
}))

beforeEach(() => {
  query.current = {}
})

const SITES = {
  'https://stripe.com': stripe,
  'https://linear.app': linear,
  'https://vercel.com': vercel,
  'https://airbnb.com': airbnb,
  'https://spotify.com': spotify
}

const render = (url, props = {}) =>
  renderMarkup(<Results brand={SITES[url]} url={url} {...props} />)

describe.each(Object.keys(SITES))('%s', url => {
  test('renders every preview section', () => {
    const text = textOf(render(url))
    for (const section of [
      'Logo',
      'Colors',
      'Typography',
      'Components',
      'Radius',
      'Spacing',
      'Contrast'
    ]) {
      expect(text).toContain(section)
    }
  })

  test('labels each type level with its own token', () => {
    const text = textOf(render(url))
    const scale = SITES[url].typography.scale
    if (scale.h1) expect(text).toMatch(/headline-lg h1 ·/)
    if (scale.body) expect(text).toMatch(/body-md body ·/)
    if (scale.small) expect(text).toMatch(/body-sm small ·/)
  })
})

test('names the logo variants the page did not have', () => {
  expect(textOf(render('https://vercel.com'))).toMatch(/No wordmark found/)
})

test('counts what the DESIGN.md holds', () => {
  const text = textOf(render('https://stripe.com'))
  expect(text).toMatch(/7 colors/)
  expect(text).toMatch(/7 type styles/)
  expect(text).toMatch(/\d+ lines/)
})

test('opens the view named in the URL', () => {
  query.current = { view: 'design-md' }
  const markdown = render('https://stripe.com')
  expect(markdown).toContain('id="design-md-panel-design-md"')
  expect(textOf(markdown)).toContain('# Stripe')
  query.current = { view: 'json' }
  const json = render('https://stripe.com')
  expect(json).toContain('id="design-md-panel-json"')
})

test('the preview stays mounted under the other views, so its fonts load once', () => {
  const previewIsHidden = () =>
    /<div[^>]* hidden=""[^>]*>(?=.*Copy primary #533AFD)/.test(
      render('https://stripe.com')
    )
  expect(previewIsHidden()).toBe(false)
  for (const view of ['design-md', 'json']) {
    query.current = { view }
    expect(previewIsHidden()).toBe(true)
  }
})

test('falls back to the preview for an unknown view', () => {
  query.current = { view: 'nope' }
  expect(render('https://stripe.com')).toContain('id="design-md-panel-preview"')
})

test('every preview box is a button that copies its value', () => {
  const html = render('https://stripe.com')
  for (const label of [
    'Copy primary #533AFD',
    'Copy #FFFFFF',
    'Copy Icon logo on light URL',
    'Copy radius md',
    'Copy radius full'
  ]) {
    expect(html).toMatch(new RegExp(`<button[^>]*aria-label="${label}"`))
  }
  for (const shadow of stripe.layout.shadows) {
    expect(html).toContain(
      `aria-label="Copy ${shadow.replaceAll('"', '&quot;')}"`
    )
  }
})

test('counts in the singular when there is one of a kind', () => {
  const text = textOf(
    renderMarkup(
      <Results
        brand={{
          colors: { primary: '#123456' },
          typography: {
            fonts: [{ family: 'Inter' }],
            scale: { body: { font: 'Inter', size: 16, weight: 400 } }
          },
          components: { link: { color: '#123456' } }
        }}
        url='https://acme.com'
      />
    )
  )
  expect(text).toMatch(/1 color /)
  expect(text).toMatch(/1 type style /)
  expect(text).toMatch(/1 component /)
  expect(text).toContain('1 font · 1 style')
})

test('the header shows the icon only when it has a url', () => {
  const withIcon = icon =>
    renderMarkup(
      <Results brand={{ ...stripe, logo: { icon } }} url='https://stripe.com' />
    )
  expect(withIcon({ url: 'icon.png' })).toContain('src="icon.png"')
  expect(withIcon({ url: null, type: 'png' })).not.toMatch(
    /<img[^>]*alt=""[^>]*class/
  )
})
