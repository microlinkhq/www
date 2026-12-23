import React from 'react'
import { expect, test, vi } from 'vitest'

import { CapabilityList } from '../../../../../src/components/pages/metadata/capabilities/items'
import { renderStyles } from '../../../../utils/render-styles'
import { colors } from '../../../../../src/theme'

vi.mock('components/elements/Text', async importOriginal => {
  const { compileCssProp } = await import('../../../../utils/compile-css-prop')
  return compileCssProp(await importOriginal())
})

test('lists the metadata capabilities in two tablet columns with grey descriptions', () => {
  const { html, css } = renderStyles(<CapabilityList />)

  expect(html).toContain('Every source merged, zero parsing')
  expect(css).toContain('calc(50% - 12px)')
  expect(css).toContain(`color:${colors.black70}`)
})
