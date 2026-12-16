import React from 'react'
import { expect, test } from 'vitest'

import { renderMarkup } from '../../../../utils/render-markup'
import { Colors } from '../../../../../src/components/pages/design-md/colors'

const textOf = html => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ')

test('counts only the variables that hold a hex color', () => {
  const text = textOf(
    renderMarkup(
      <Colors
        brand={{
          colors: {
            primary: '#123456',
            variables: { '--brand': '#123456', '--gap': '12px' }
          }
        }}
      />
    )
  )
  expect(text).toContain('Show the 1 color variable declared by the page')
  expect(text).toContain('1 role')
  expect(text).not.toContain('1 roles')
})
