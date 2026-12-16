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
  expect(text).toContain('Not found: dark.')
})

test('says so when no logo was read', () => {
  expect(textOf(renderMarkup(<Logo brand={{}} />))).toContain(
    'No logo was read from this page.'
  )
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
  expect(text).toContain('1 of 3')
  expect(text).toContain('Not found: wordmark, dark.')
})

test('the light and dark tiles wrap instead of clipping on a narrow screen', () => {
  const { css } = renderStyles(
    <Logo brand={{ logo: { icon: { url: 'icon.png', type: 'png' } } }} />
  )
  expect(css).toMatch(/flex-wrap:\s*wrap/)
  expect(css).toMatch(/flex:\s*1 1 120px/)
  expect(css).not.toMatch(/min-width:\s*120px/)
})
