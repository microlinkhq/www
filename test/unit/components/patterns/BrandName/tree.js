import React from 'react'
import { describe, expect, test } from 'vitest'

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

  test('keeps text without a brand as is', () => {
    const node = <p>No brand here</p>
    expect(renderMarkup(withBrandLogosTree(node))).toBe(renderMarkup(node))
  })
})
