import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { ServerLocation } from '@gatsbyjs/reach-router'
import { ServerStyleSheet, ThemeProvider } from 'styled-components'
import { describe, expect, test, vi } from 'vitest'

import themeSpec from '../../../../../../../src/theme'

import {
  SocialMediaCoverage,
  spansFullRow
} from '../../../../../../../src/components/pages/use-cases/social-media/hub'
import { NETWORKS } from '../../../../../../../src/components/pages/use-cases/social-media/hub/networks'

vi.mock('components/patterns/Layout', () => ({ default: () => null }))

describe('spansFullRow', () => {
  test('widens only the last card of an odd count', () => {
    expect([0, 1, 2, 3, 4].map(index => spansFullRow(index, 5))).toEqual([
      false,
      false,
      false,
      false,
      true
    ])
  })

  test('widens no card of an even count', () => {
    expect([0, 1, 2, 3].map(index => spansFullRow(index, 4))).toEqual([
      false,
      false,
      false,
      false
    ])
  })
})

describe('SocialMediaCoverage', () => {
  test('spans the last card across the row when the count is odd', () => {
    const sheet = new ServerStyleSheet()
    try {
      renderToStaticMarkup(
        sheet.collectStyles(
          <ServerLocation url='/use-cases/social-media'>
            <ThemeProvider theme={themeSpec}>
              <SocialMediaCoverage />
            </ThemeProvider>
          </ServerLocation>
        )
      )
      const css = sheet.getStyleTags()
      expect(NETWORKS.length % 2).toBe(1)
      expect(css.match(/grid-column:1\/-1/g)).toHaveLength(1)
    } finally {
      sheet.seal()
    }
  })
})
