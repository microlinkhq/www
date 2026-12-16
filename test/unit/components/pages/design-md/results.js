import React from 'react'
import { beforeEach, describe, expect, test, vi } from 'vitest'

import { renderMarkup } from '../../../../utils/render-markup'
import { Results } from '../../../../../src/components/pages/design-md/results'
import stripe from '../../../../utils/fixtures/brand/stripe.com.json'
import linear from '../../../../utils/fixtures/brand/linear.app.json'
import vercel from '../../../../utils/fixtures/brand/vercel.com.json'
import airbnb from '../../../../utils/fixtures/brand/airbnb.com.json'
import spotify from '../../../../utils/fixtures/brand/spotify.com.json'
import vercelDark from '../../../../utils/fixtures/brand/vercel.com.dark.json'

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

const textOf = html => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ')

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

test('shows the example badge only for the example', () => {
  expect(textOf(render('https://stripe.com', { isExample: true }))).toContain(
    'Example'
  )
  expect(textOf(render('https://stripe.com'))).not.toContain('Example')
})

test('names the logo variants the page did not have', () => {
  expect(textOf(render('https://vercel.com'))).toMatch(
    /Not found: [^.]*wordmark/
  )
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

test('falls back to the preview for an unknown view', () => {
  query.current = { view: 'nope' }
  expect(render('https://stripe.com')).toContain('id="design-md-panel-preview"')
})

test('marks the chosen color scheme in the switch', () => {
  const html = renderMarkup(
    <Results brand={vercelDark} url='https://vercel.com' colorScheme='dark' />
  )
  expect(html).toContain('aria-label="Color scheme"')
  expect(html).toMatch(/aria-checked="true"[^>]*>(<[^>]+>)*Dark/)
  expect(html).toMatch(/aria-checked="false"[^>]*>(<[^>]+>)*Light/)
})
