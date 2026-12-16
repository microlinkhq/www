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
  expect(text).toContain('The 1 color variable declared by the page')
  expect(text).toContain('1 role')
  expect(text).not.toContain('1 roles')
})

test('the first role swatch spans two columns', () => {
  const html = renderMarkup(
    <Colors brand={{ colors: { primary: '#123456', background: '#FFFFFF' } }} />
  )
  expect(html.match(/grid-column:span 2/g)).toHaveLength(1)
})

test('leaves the variables out when none holds a hex color', () => {
  const text = textOf(
    renderMarkup(
      <Colors
        brand={{
          colors: { primary: '#123456', variables: { '--gap': '8px' } }
        }}
      />
    )
  )
  expect(text).not.toContain('color variable')
})

test('says so when no colors were read', () => {
  expect(textOf(renderMarkup(<Colors brand={{}} />))).toContain(
    'No colors were read from this page.'
  )
})

test('a sliver of the palette still shows in the bar', () => {
  const html = renderMarkup(
    <Colors
      brand={{
        colors: {
          primary: '#123456',
          palette: [
            { hex: '#123456', usage: 0.9 },
            { hex: '#ABCDEF', usage: 0.001 }
          ]
        }
      }}
    />
  )
  expect(html).toContain('background:#ABCDEF;flex:0.01')
  expect(html).toContain('background:#123456;flex:0.9')
})
