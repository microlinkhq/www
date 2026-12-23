import React from 'react'
import { describe, expect, test } from 'vitest'

import {
  SkeletonLine,
  SkeletonSpinner
} from '../../../../src/components/patterns/Skeleton'
import { colors } from '../../../../src/theme'
import { renderStyles, rulesOf } from '../../../utils/render-styles'

describe('SkeletonLine', () => {
  test('spans the row as a thin bar by default', () => {
    expect(renderStyles(<SkeletonLine />).css).toContain(
      'height:12px;width:100%;'
    )
  })

  test('takes its own size', () => {
    expect(renderStyles(<SkeletonLine $w='55%' $h='18px' />).css).toContain(
      'height:18px;width:55%;'
    )
  })
})

test('the spinner is grey and sits above the placeholder lines', () => {
  const rendered = renderStyles(<SkeletonSpinner />)

  expect(rendered.css).toContain(`stroke:${colors.black40};`)
  expect(rulesOf(rendered, 'viewBox')).toContain('z-index:1;')
})
