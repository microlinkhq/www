import React from 'react'
import { expect, test } from 'vitest'

import { renderMarkup } from '../../../../utils/render-markup'
import { Sidebar } from '../../../../../src/components/pages/design-md/sidebar'

const textOf = html => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ')

test('each contrast pair says whether it passes AA', () => {
  const text = textOf(
    renderMarkup(
      <Sidebar
        brand={{
          colors: {
            text: '#000000',
            textMuted: '#999999',
            background: '#FFFFFF'
          }
        }}
      />
    )
  )
  expect(text).toContain('Text on background 21.0:1 AA')
  expect(text).toContain('Muted text on background 2.9:1 fails AA')
})

test('leaves the contrast list out when no pair was read', () => {
  expect(textOf(renderMarkup(<Sidebar brand={{}} />))).not.toContain('Contrast')
})
