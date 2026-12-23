import React from 'react'
import { expect, test } from 'vitest'

import { LineIcon } from '../../../../src/components/icons/LineIcon'
import { renderMarkup } from '../../../utils/render-markup'

test('draws a decorative 20px stroke icon around its shapes', () => {
  expect(
    renderMarkup(
      <LineIcon>
        <path d='M0 0' />
      </LineIcon>
    )
  ).toBe(
    '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M0 0"></path></svg>'
  )
})
