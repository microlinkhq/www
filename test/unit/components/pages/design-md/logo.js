import React from 'react'
import { expect, test } from 'vitest'

import { renderMarkup, textOf } from '../../../../utils/render-markup'
import { renderStyles } from '../../../../utils/render-styles'
import { Logo } from '../../../../../src/components/pages/design-md/logo'

test('each variant names its type and size when the size is known', () => {
  const text = textOf(
    renderMarkup(
      <Logo
        brand={{
          logo: {
            icon: { url: 'icon.png', type: 'png', width: 180, height: 180 },
            wordmark: { url: 'mark.svg', type: 'svg' }
          }
        }}
      />
    )
  )
  expect(text).toContain('icon · png · 180×180')
  expect(text).toContain('wordmark · svg')
  expect(text).toContain('No dark found')
  expect(text).toContain('dark · not found')
})

test('every variant gets a dotted box when no logo was read', () => {
  const text = textOf(renderMarkup(<Logo brand={{}} />))
  expect(text).toContain('0 of 3 found')
  for (const variant of ['icon', 'wordmark', 'dark']) {
    expect(text).toContain(`No ${variant} found`)
  }
  expect(renderStyles(<Logo brand={{}} />).css).toMatch(/border:\s*2px dotted/)
})

test('variants keep their order, with the missing ones in place', () => {
  const text = textOf(
    renderMarkup(
      <Logo brand={{ logo: { dark: { url: 'dark.svg', type: 'svg' } } }} />
    )
  )
  const order = ['No icon found', 'No wordmark found', 'dark · svg'].map(part =>
    text.indexOf(part)
  )
  expect(order.every(index => index >= 0)).toBe(true)
  expect([...order].sort((a, b) => a - b)).toEqual(order)
})

test('a variant with no url counts as not found', () => {
  const text = textOf(
    renderMarkup(
      <Logo
        brand={{
          logo: {
            icon: { url: 'icon.png', type: 'png' },
            wordmark: { url: null, type: 'svg', width: 60, height: 25 }
          }
        }}
      />
    )
  )
  expect(text).toContain('1 of 3 found')
  expect(text).toContain('No wordmark found')
  expect(text).toContain('No dark found')
})

test('the light and dark tiles wrap instead of clipping on a narrow screen', () => {
  const { css } = renderStyles(
    <Logo brand={{ logo: { icon: { url: 'icon.png', type: 'png' } } }} />
  )
  expect(css).toMatch(/flex-wrap:\s*wrap/)
  expect(css).toMatch(/flex:\s*1 1 120px/)
  expect(css).not.toMatch(/min-width:\s*120px/)
})

test('a missing variant shrinks with a narrow screen instead of overflowing', () => {
  const html = renderMarkup(<Logo brand={{}} />)
  expect(html).toMatch(/flex:\s*0 1 240px/)
  expect(html).not.toMatch(/min-width:\s*240px/)
})
