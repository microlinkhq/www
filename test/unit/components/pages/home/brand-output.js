import React from 'react'
import { describe, expect, test, vi } from 'vitest'
import {
  BrandOutput,
  brandNameFor,
  hasBrand
} from '../../../../../src/components/pages/home/brand-output'
import { BrandSections } from '../../../../../src/components/pages/design-md/brand-sections'
import { mountInFakeDom } from '../../../../utils/fake-dom'
import { renderMarkup, textOf } from '../../../../utils/render-markup'
import linear from '../../../../utils/fixtures/brand/linear.app.json'
import stripe from '../../../../utils/fixtures/brand/stripe.com.json'

const ICON = { url: 'https://x.com/icon.png' }

const render = (brand, url = 'https://stripe.com') =>
  renderMarkup(<BrandOutput brand={brand} url={url} maxHeight='504px' />)

vi.mock('yaml', () => {
  throw new Error('yaml must stay out of the home page bundle')
})

describe('home brand output', () => {
  test.each([
    ['an icon', { logo: { icon: ICON } }, 'Logo'],
    ['a wordmark', { logo: { wordmark: ICON } }, 'Logo'],
    ['a dark logo', { logo: { dark: ICON } }, 'Logo'],
    ['a color', { colors: { primary: '#533AFD' } }, 'Colors'],
    [
      'a palette',
      { colors: { palette: [{ hex: '#FFFFFF', usage: 1 }] } },
      'Colors'
    ],
    ['a font', { typography: { fonts: [{ family: 'Inter' }] } }, 'Typography'],
    [
      'a type scale',
      { typography: { scale: { h1: { size: 48 } } } },
      'Typography'
    ],
    [
      'a button',
      { components: { button: { primary: { radius: 4 } } } },
      'Components'
    ],
    ['a card', { components: { card: { radius: 6 } } }, 'Components'],
    ['a radius', { layout: { radius: { scale: [4] } } }, 'Radius']
  ])(
    'a brand with only %s renders that group and omits the others',
    (_, brand, title) => {
      expect(hasBrand(brand)).toBe(true)
      const text = textOf(render(brand))
      expect(text).toContain(title)
      for (const other of [
        'Logo',
        'Colors',
        'Typography',
        'Components',
        'Radius'
      ]) {
        if (other !== title) expect(text).not.toContain(other)
      }
    }
  )

  test('a component token with no set fields still renders', () => {
    for (const name of ['button', 'link', 'input', 'card', 'nav']) {
      const brand = { components: { [name]: { sticky: false } } }
      expect(hasBrand(brand)).toBe(true)
      const text = textOf(render(brand))
      expect(text).toContain('Components')
      expect(text).not.toContain('Logo')
    }
    const nav = {
      components: { nav: { height: null, background: null, sticky: false } }
    }
    expect(hasBrand(nav)).toBe(true)
    expect(textOf(render(nav))).toContain('nav')
  })

  test('a logo group with only an icon keeps the empty wordmark and dark tiles', () => {
    const text = textOf(render({ logo: { icon: ICON } }))
    expect(text).toContain('No wordmark found')
    expect(text).toContain('No dark found')
  })

  test('the DESIGN.md tool still shows every group of a partial brand', () => {
    const text = textOf(
      renderMarkup(
        <BrandSections
          brand={{ colors: { primary: '#533AFD' } }}
          name='Stripe'
          onCopy={() => {}}
        />
      )
    )
    for (const title of [
      'Logo',
      'Colors',
      'Typography',
      'Components',
      'Radius'
    ]) {
      expect(text).toContain(title)
    }
  })

  test('a missing or empty brand falls back to the empty state', () => {
    expect(hasBrand(undefined)).toBe(false)
    expect(hasBrand(null)).toBe(false)
    expect(hasBrand({ colorScheme: 'light' })).toBe(false)
    expect(
      hasBrand({
        logo: { icon: null },
        colors: { primary: null, palette: [], variables: {} },
        typography: null,
        components: { button: null },
        layout: { radius: { scale: [], full: false }, shadows: [] }
      })
    ).toBe(false)
  })

  test('the hero draws the same sections as the DESIGN.md tool', () => {
    const tool = renderMarkup(
      <BrandSections brand={stripe} name='Stripe' onCopy={() => {}} />
    )
    expect(render(stripe)).toContain(tool)
    const text = textOf(tool)
    for (const title of [
      'Logo',
      'Colors',
      'Typography',
      'Components',
      'Radius'
    ]) {
      expect(text).toContain(title)
    }
  })

  test('a real brand shows its colors and font', () => {
    const text = textOf(render(stripe))
    expect(text).toContain(stripe.colors.primary)
    expect(text).toContain(stripe.typography.fonts[0].family)
  })

  test('a dark brand draws on its own background', () => {
    const { background, text } = linear.colors
    expect(render(linear, 'https://linear.app')).toContain(
      `background:${background};color:${text}`
    )
  })

  test('the brand name comes from the demo URL, and a bad URL names nothing', () => {
    expect(brandNameFor('https://www.stripe.com/pricing')).toBe('Stripe')
    expect(brandNameFor('not a url')).toBe('')
    expect(brandNameFor(undefined)).toBe('')
  })
})

test('a click on a color copies it', async () => {
  const writeText = vi.fn()
  vi.stubGlobal('navigator', { clipboard: { writeText } })
  const page = await mountInFakeDom(
    <BrandOutput
      brand={{ colors: { primary: '#533AFD' } }}
      url='https://stripe.com'
    />
  )
  const [swatch] = page.all(node =>
    node.attributes['aria-label']?.startsWith('Copy ')
  )

  await page.click(swatch)

  expect(writeText).toHaveBeenCalledWith('#533AFD')
  await page.unmount()
  vi.unstubAllGlobals()
})
