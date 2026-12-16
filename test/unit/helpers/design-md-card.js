import { describe, expect, test } from 'vitest'
import {
  cardUrl,
  siteOf,
  withCardImage
} from '../../../src/helpers/design-md-card'

describe('siteOf', () => {
  test('reads a bare host from what the visitor typed', () => {
    expect(siteOf('penpot.app')).toBe('penpot.app')
    expect(siteOf(' https://www.Penpot.app/pricing?x=1 ')).toBe('penpot.app')
    expect(siteOf('http://sub.penpot.app')).toBe('sub.penpot.app')
  })

  test('leaves out what is not a public host', () => {
    expect(siteOf(null)).toBeNull()
    expect(siteOf('')).toBeNull()
    expect(siteOf('localhost')).toBeNull()
    expect(siteOf('http://')).toBeNull()
  })
})

test('the card is the og service rendering the canonical tool page', () => {
  const url = new URL(cardUrl('penpot.app'))
  expect(url.origin + url.pathname).toBe('https://og.microlink.io/og')
  expect([...url.searchParams.keys()]).toEqual(['url'])
  expect(url.searchParams.get('url')).toBe(
    'https://microlink.io/tools/design-md?url=penpot.app'
  )
})

const PAGE = [
  '<meta name="twitter:title" content="DESIGN.md Generator" data-gatsby-head="true"/>',
  '<meta name="twitter:image" content="https://microlink.io/images/og/tools-design-md.png?v=1" data-gatsby-head="true"/>',
  '<meta property="og:image" content="https://microlink.io/images/og/tools-design-md.png?v=1" data-gatsby-head="true"/>',
  '<meta property="og:image:alt" content="keep me" data-gatsby-head="true"/>'
].join('')

test('swaps only the og and twitter images, escaping the new address', () => {
  const html = withCardImage(PAGE, 'https://og.example/og?a=1&b="2"')
  const escaped = 'https://og.example/og?a=1&amp;b=&quot;2&quot;'
  expect(html).toContain(`<meta name="twitter:image" content="${escaped}"`)
  expect(html).toContain(`<meta property="og:image" content="${escaped}"`)
  expect(html).toContain('content="keep me"')
  expect(html).toContain('content="DESIGN.md Generator"')
  expect(html).not.toContain('tools-design-md.png')
})
