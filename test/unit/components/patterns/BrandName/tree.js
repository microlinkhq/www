import React from 'react'
import { describe, expect, test, vi } from 'vitest'

import { renderMarkup } from '../../../../utils/render-markup'
import Text from '../../../../../src/components/elements/Text'
import { Link } from '../../../../../src/components/elements/Link'
import {
  BrandLogos,
  withBrandLogosTree
} from '../../../../../src/components/patterns/BrandName/tree'

const logos = html => (html.match(/<svg/g) || []).length

describe('withBrandLogosTree', () => {
  test('marks brands inside host elements, text components and links', () => {
    const html = renderMarkup(
      <BrandLogos>
        <>
          Read <b>YouTube</b> and{' '}
          <Text as='span'>
            <Link href='/x'>LinkedIn</Link>
          </Text>
        </>
      </BrandLogos>
    )
    expect(logos(html)).toBe(2)
    expect(html).toContain('href="/x"')
  })

  test('leaves code and unknown components alone', () => {
    const Opaque = ({ children }) => <span>{children}</span>
    const html = renderMarkup(
      <BrandLogos>
        <>
          <code>YouTube</code>
          <Text as='code'>TikTok</Text>
          <Opaque>Instagram</Opaque>
        </>
      </BrandLogos>
    )
    expect(logos(html)).toBe(0)
  })

  test('marks brands in an array of nodes', () => {
    const html = renderMarkup(<>{withBrandLogosTree(['Read ', 'YouTube'])}</>)
    expect(logos(html)).toBe(1)
  })

  test('returns an element without children untouched', () => {
    const node = <hr />
    expect(withBrandLogosTree(node)).toBe(node)
  })

  test('spreads several children without a missing key warning', () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    const html = renderMarkup(
      withBrandLogosTree(
        <p>
          Read <b>YouTube</b> and TikTok
        </p>
      )
    )
    expect(logos(html)).toBe(2)
    expect(error).not.toHaveBeenCalled()
    error.mockRestore()
  })

  test('keeps text without a brand as is', () => {
    const node = <p>No brand here</p>
    expect(renderMarkup(withBrandLogosTree(node))).toBe(renderMarkup(node))
  })
})
