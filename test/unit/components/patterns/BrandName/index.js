import React from 'react'
import { describe, expect, test } from 'vitest'

import { renderMarkup } from '../../../../utils/render-markup'
import {
  BrandName,
  withBrandLogos
} from '../../../../../src/components/patterns/BrandName'
import { BRANDS } from '../../../../../src/components/patterns/BrandName/brands'

const partsOf = text => {
  const result = withBrandLogos(text)
  return typeof result === 'string' ? [result] : result.props.children
}

const brandsIn = text =>
  partsOf(text).flatMap(node =>
    typeof node === 'string' ? [] : [node.props.brand]
  )

describe('withBrandLogos', () => {
  test('returns text without a brand untouched', () => {
    expect(withBrandLogos('Paste a URL and press Capture.')).toBe(
      'Paste a URL and press Capture.'
    )
  })

  test('passes non-string nodes through', () => {
    const node = <b>YouTube</b>
    expect(withBrandLogos(node)).toBe(node)
    expect(withBrandLogos(null)).toBe(null)
  })

  test('marks every brand it knows', () => {
    for (const brand of Object.keys(BRANDS)) {
      expect(brandsIn(`Read it on ${brand} today`), brand).toEqual([brand])
    }
  })

  test('keeps the text around each brand in order', () => {
    const nodes = partsOf('Instagram, X, TikTok and LinkedIn.')
    expect(
      nodes.map(node =>
        typeof node === 'string' ? node : `<${node.props.children}>`
      )
    ).toEqual([
      '<Instagram,>',
      ' ',
      '<X,>',
      ' ',
      '<TikTok>',
      ' and ',
      '<LinkedIn.>'
    ])
  })

  test('keeps trailing punctuation and possessives on the line of the logo', () => {
    const [, name] = partsOf('Read YouTube, Instagram and X’s posts')
    expect(name.props.children).toBe('YouTube,')
    expect(partsOf('follow X’s terms')[1].props.children).toBe('X’s')
    expect(partsOf('the Instagram API).')[1].props.children).toBe('Instagram')
  })

  test('marks possessives and slashes but not parts of other words', () => {
    expect(brandsIn('follow X’s terms')).toEqual(['X'])
    expect(brandsIn('X/Twitter')).toEqual(['X'])
    expect(brandsIn('YouTube Shorts')).toEqual(['YouTube'])
    expect(brandsIn('Googlebot, X-Robots-Tag, linkedin.com, x.com')).toEqual([])
    expect(brandsIn('@X and youtube.com/X')).toEqual([])
    expect(brandsIn('a 1200 X630 image')).toEqual([])
  })
})

describe('BrandName', () => {
  test('draws the logo in the brand color before its name', () => {
    const html = renderMarkup(<BrandName brand='LinkedIn' />)
    expect(html).toMatch(/<svg[^>]*aria-hidden="true"[^>]*fill="#0A66C2"/)
    expect(html.indexOf('<svg')).toBeLessThan(html.indexOf('LinkedIn'))
  })

  test('keeps the spaces around a brand inside a flex container', () => {
    const html = renderMarkup(
      <span css={{ display: 'flex' }}>
        {withBrandLogos('YouTube embed code')}
      </span>
    )
    expect(html).toMatch(
      /<span><span[^>]*><svg[\s\S]*?<\/svg>YouTube<\/span> embed code<\/span>/
    )
  })

  test('takes a custom label', () => {
    const html = renderMarkup(<BrandName brand='X'>X/Twitter</BrandName>)
    expect(html).toContain('X/Twitter</span>')
    expect(html).toContain(`fill="#${BRANDS.X.hex}"`)
  })
})
