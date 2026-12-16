import { describe, expect, test } from 'vitest'
import { parse } from 'yaml'

import {
  brandNameOf,
  brandToDesignMd,
  contrastChecksOf,
  hostnameOf
} from 'helpers/design-md'
import stripe from '../../utils/fixtures/brand/stripe.com.json'
import linear from '../../utils/fixtures/brand/linear.app.json'
import airbnb from '../../utils/fixtures/brand/airbnb.com.json'
import spotify from '../../utils/fixtures/brand/spotify.com.json'
import vercel from '../../../src/components/pages/design-md/example/light.json'

const BRANDS = {
  'stripe.com': stripe,
  'linear.app': linear,
  'vercel.com': vercel,
  'airbnb.com': airbnb,
  'spotify.com': spotify
}
const SITES = Object.keys(BRANDS)
const SECTION_ORDER = [
  'Overview',
  'Colors',
  'Typography',
  'Layout',
  'Elevation & Depth',
  'Shapes',
  'Motion & Micro-interaction',
  'Components',
  "Do's and Don'ts"
]

const brandOf = site => BRANDS[site]

const frontMatterOf = markdown => {
  const [, yaml] = markdown.match(/^---\n([\s\S]*?)\n---\n/)
  return parse(yaml)
}

const sectionsOf = markdown =>
  [...markdown.matchAll(/^## (.+)$/gm)].map(([, heading]) => heading)

describe('brandToDesignMd', () => {
  test.each(SITES)('%s front matter follows the DESIGN.md schema', site => {
    const tokens = frontMatterOf(
      brandToDesignMd(brandOf(site), `https://${site}`)
    )
    expect(tokens.version).toBe('alpha')
    expect(typeof tokens.name).toBe('string')
    expect(tokens.colors.primary).toMatch(/^#[0-9A-F]{6}([0-9A-F]{2})?$/i)
    for (const style of Object.values(tokens.typography)) {
      expect(style.fontSize).toMatch(/^\d+(\.\d+)?px$/)
      expect(typeof style.fontWeight).toBe('number')
    }
    for (const value of Object.values(tokens.rounded)) {
      expect(value).toMatch(/^\d+(\.\d+)?px$/)
    }
    for (const { duration } of Object.values(tokens.motion ?? {})) {
      expect(duration).toMatch(/^\d+ms$/)
    }
  })

  test.each(SITES)('%s sections keep the spec order', site => {
    const sections = sectionsOf(
      brandToDesignMd(brandOf(site), `https://${site}`)
    )
    const positions = sections.map(section => SECTION_ORDER.indexOf(section))
    expect(positions.every(position => position >= 0)).toBe(true)
    expect(positions).toEqual([...positions].sort((a, b) => a - b))
  })

  test('stripe maps every brand field to its token', () => {
    const tokens = frontMatterOf(
      brandToDesignMd(brandOf('stripe.com'), 'https://stripe.com')
    )
    expect(tokens.name).toBe('Stripe')
    expect(tokens.colors).toEqual({
      primary: '#533AFD',
      background: '#FFFFFF',
      surface: '#F8FAFD',
      'on-surface': '#061B31',
      'on-surface-variant': '#50617A',
      outline: '#E5EDF5',
      'inverse-surface': '#0D1738'
    })
    expect(tokens.typography['headline-lg']).toEqual({
      fontFamily: 'sohne-var',
      fontSize: '48px',
      fontWeight: 300,
      lineHeight: 1.15,
      letterSpacing: '-0.02em'
    })
    expect(tokens.typography['body-md']).toEqual({
      fontFamily: 'sohne-var',
      fontSize: '16px',
      fontWeight: 300,
      lineHeight: 1.4
    })
    expect(tokens.rounded.full).toBe('9999px')
  })

  test('a component color equal to a color token becomes a reference', () => {
    const { components } = frontMatterOf(
      brandToDesignMd(brandOf('stripe.com'), 'https://stripe.com')
    )
    expect(components['button-primary'].backgroundColor).toBe(
      '{colors.primary}'
    )
    expect(components['button-primary'].textColor).toBe('{colors.background}')
    expect(components['button-primary-hover'].backgroundColor).toBe('#4032C8')
    expect(components['button-primary-focus'].outline).toBe(
      '3px solid #5452FBBF'
    )
    expect(components.card.border).toBe('1px solid #E5EDF5')
  })

  test('a missing field is left out rather than written as null', () => {
    const markdown = brandToDesignMd(
      { colorScheme: 'light', colors: { primary: '#123456', accent: null } },
      'https://acme.com'
    )
    const tokens = frontMatterOf(markdown)
    expect(tokens).toEqual({
      version: 'alpha',
      name: 'Acme',
      description:
        'Design system of acme.com, read by the Microlink Brand API.',
      colors: { primary: '#123456' }
    })
    expect(markdown).not.toMatch(/null|undefined/)
    expect(sectionsOf(markdown)).toEqual([
      'Overview',
      'Colors',
      'Elevation & Depth',
      "Do's and Don'ts"
    ])
  })

  test('breakpoints are written even when no spacing scale was read', () => {
    const markdown = brandToDesignMd(
      { layout: { breakpoints: [640, 1024] } },
      'https://acme.com'
    )
    expect(sectionsOf(markdown)).toContain('Layout')
    expect(markdown).toContain('- Breakpoints: 640px, 1024px.')
  })

  test('a spacing scale alone still writes the layout section', () => {
    const markdown = brandToDesignMd(
      { layout: { spacing: { base: 8, scale: [8, 16] } } },
      'https://acme.com'
    )
    expect(sectionsOf(markdown)).toContain('Layout')
    expect(markdown).toContain('- Spacing base: 8px.')
  })

  test('the same brand always writes the same file', () => {
    const brand = brandOf('linear.app')
    expect(brandToDesignMd(brand, 'https://linear.app')).toBe(
      brandToDesignMd(brand, 'https://linear.app')
    )
  })
})

describe('contrastChecksOf', () => {
  test('flags a pair below WCAG AA', () => {
    const checks = contrastChecksOf({
      colors: { text: '#777777', background: '#888888' }
    })
    expect(checks).toHaveLength(1)
    expect(checks[0].passes).toBe(false)
  })

  test('skips a color it cannot parse', () => {
    expect(
      contrastChecksOf({
        colors: { text: 'currentColor', background: '#FFFFFF' }
      })
    ).toEqual([])
  })
})

describe('brandNameOf', () => {
  test('names the brand after the first label of the host', () => {
    expect(brandNameOf('https://www.stripe.com/pricing')).toBe('Stripe')
    expect(brandNameOf('https://linear.app')).toBe('Linear')
    expect(hostnameOf('https://www.stripe.com/pricing')).toBe('stripe.com')
  })
})
