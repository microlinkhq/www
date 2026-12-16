import { describe, expect, test } from 'vitest'
import { parse } from 'yaml'

import {
  brandNameOf,
  brandToDesignMd,
  contrastChecksOf,
  hostnameOf,
  opaqueOver,
  shareOf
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

  test('a max width alone still writes the layout section', () => {
    expect(
      brandToDesignMd({ layout: { maxWidth: 1200 } }, 'https://acme.com')
    ).toContain('- Content max width: 1200px.')
  })

  test('a spacing scale alone still writes the layout section', () => {
    const markdown = brandToDesignMd(
      { layout: { spacing: { base: 8, scale: [8, 16] } } },
      'https://acme.com'
    )
    expect(sectionsOf(markdown)).toContain('Layout')
    expect(markdown).toContain('- Spacing base: 8px.')
  })

  test('a page with no colors writes no colors section', () => {
    expect(sectionsOf(brandToDesignMd({}, 'https://acme.com'))).toEqual([
      'Overview',
      'Elevation & Depth',
      "Do's and Don'ts"
    ])
  })

  test('fonts alone still write the typography section', () => {
    const markdown = brandToDesignMd(
      {
        typography: {
          fonts: [{ family: 'Inter', role: 'body', weights: [400, 700] }]
        }
      },
      'https://acme.com'
    )
    expect(sectionsOf(markdown)).toContain('Typography')
    expect(markdown).toContain('- **Inter** (body): weights 400, 700.')
  })

  test('the overview names the primary color and the main typeface', () => {
    const markdown = brandToDesignMd(
      brandOf('stripe.com'),
      'https://stripe.com'
    )
    expect(markdown).toContain(
      'Stripe renders in a light color scheme with **#533AFD** as its primary color and **sohne-var** as its main typeface.'
    )
    expect(
      brandToDesignMd({ colorScheme: 'dark' }, 'https://acme.com')
    ).toContain('Acme renders in a dark color scheme.')
  })

  test('a type style writes its line height and tracking', () => {
    const markdown = brandToDesignMd(
      brandOf('stripe.com'),
      'https://stripe.com'
    )
    expect(markdown).toContain(
      '- **headline-lg:** sohne-var 48px, weight 300, line height 1.15, tracking -0.02em.'
    )
    expect(markdown).toContain(
      '- **body-md:** sohne-var 16px, weight 300, line height 1.4.'
    )
  })

  test('a type style leaves out a family or weight it does not have', () => {
    const lineFor = style =>
      brandToDesignMd(
        { typography: { scale: { body: style } } },
        'https://acme.com'
      )
        .split('\n')
        .find(line => line.startsWith('- **body-md:**'))
    expect(lineFor({ font: null, size: 16, weight: 400 })).toBe(
      '- **body-md:** 16px, weight 400.'
    )
    expect(lineFor({ font: 'Inter', size: 16, weight: null })).toBe(
      '- **body-md:** Inter 16px.'
    )
  })

  test('the palette lists at most twelve colors', () => {
    const palette = Array.from({ length: 13 }, (_, index) => ({
      hex: `#0000${String(index).padStart(2, '0')}`,
      usage: 0.05
    }))
    const markdown = brandToDesignMd(
      { colors: { primary: '#123456', palette } },
      'https://acme.com'
    )
    expect(markdown).toContain('- #000011: 5%')
    expect(markdown).not.toContain('#000012')
  })

  test('elevation lists the shadows, or says there are none', () => {
    expect(
      brandToDesignMd(
        { layout: { shadows: ['0 1px 2px #0000001A'] } },
        'https://acme.com'
      )
    ).toContain('- `0 1px 2px #0000001A`')
    expect(brandToDesignMd({}, 'https://acme.com')).toContain(
      'No shadows were found: hierarchy comes from color and borders.'
    )
  })

  test('the same brand always writes the same file', () => {
    const brand = brandOf('linear.app')
    expect(brandToDesignMd(brand, 'https://linear.app')).toBe(
      brandToDesignMd(brand, 'https://linear.app')
    )
  })
})

describe('shareOf', () => {
  test('rounds a share and floors a sliver at <1%', () => {
    expect(shareOf(0.42)).toBe('42%')
    expect(shareOf(0.01)).toBe('1%')
    expect(shareOf(0.004)).toBe('<1%')
  })
})

describe('contrastChecksOf', () => {
  test('skips a pair that is missing one of its colors', () => {
    expect(contrastChecksOf({ colors: { text: '#000000' } })).toEqual([])
    expect(contrastChecksOf({ colors: { background: '#FFFFFF' } })).toEqual([])
  })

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

describe('translucent colors', () => {
  test('a translucent color blends over its backdrop', () => {
    expect(opaqueOver('#00000080', '#FFFFFF')).toBe('#808080')
    expect(opaqueOver('#123456', '#FFFFFF')).toBe('#123456')
  })

  test('a faint text color fails contrast instead of passing as opaque', () => {
    const [check] = contrastChecksOf({
      colors: { text: '#00000010', background: '#FFFFFF' }
    })
    expect(check.passes).toBe(false)
    expect(check.ratio).toBeLessThan(2)
  })

  test('a translucent background has no known backdrop, so it is not checked', () => {
    expect(
      contrastChecksOf({ colors: { text: '#000000', background: '#FFFFFF80' } })
    ).toEqual([])
  })

  test('a palette with no semantic roles still gets a Colors section', () => {
    const markdown = brandToDesignMd(
      { colors: { palette: [{ hex: '#123456', usage: 1 }] } },
      'https://acme.com'
    )
    expect(markdown).toContain('## Colors')
    expect(markdown).toContain('- #123456: 100%')
  })
})
