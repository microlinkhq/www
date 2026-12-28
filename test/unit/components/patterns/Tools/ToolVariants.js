import React from 'react'
import { describe, expect, test } from 'vitest'

import { ToolVariants } from '../../../../../src/components/patterns/Tools/ToolVariants'
import { renderMarkup } from '../../../../utils/render-markup'

const linksAt = url =>
  Array.from(
    renderMarkup(<ToolVariants />, { url }).matchAll(
      /<a ([^>]*)>([^<]*)<\/a>/g
    ),
    ([, attributes, label]) => ({
      label,
      href: attributes.match(/href="([^"]*)"/)[1],
      isCurrent: attributes.includes('aria-current="page"')
    })
  )

describe('ToolVariants', () => {
  test('links the single and bulk PDF tools and marks the open one', () => {
    expect(linksAt('/tools/website-to-pdf/bulk')).toEqual([
      { label: 'Single', href: '/tools/website-to-pdf', isCurrent: false },
      { label: 'Bulk', href: '/tools/website-to-pdf/bulk', isCurrent: true }
    ])
  })

  test('marks the open version when the address ends in a slash', () => {
    const current = linksAt('/tools/website-to-pdf/').filter(
      ({ isCurrent }) => isCurrent
    )
    expect(current).toMatchObject([{ label: 'Single' }])
  })

  test('is a named navigation landmark', () => {
    expect(
      renderMarkup(<ToolVariants />, { url: '/tools/email-extractor' })
    ).toMatch(/<nav [^>]*aria-label="Versions of this tool"/)
  })

  test('draws nothing for a tool with one version', () => {
    expect(renderMarkup(<ToolVariants />, { url: '/tools/sitemap' })).toBe('')
  })
})
