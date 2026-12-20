import { expect, test } from 'vitest'
import React from 'react'

import { renderStyles } from '../../../../utils/render-styles'
import { SignupButton } from '../../../../../src/components/patterns/SignupButton'
import { colors } from '../../../../../src/theme'

const render = props =>
  renderStyles(
    <SignupButton cta='test:hero' {...props}>
      Start for free
    </SignupButton>
  )

test('is a pink link to the sign-up page that carries its cta', () => {
  const { html, css } = render()
  expect(html).toMatch(/<a[^>]*href="[^"]*\/signup[^"]*cta=test:hero/)
  expect(css).toContain(`background:${colors.secondary}`)
})

test('a call site cannot change its look', () => {
  const { css } = render({ variant: 'default' })
  expect(css).toContain(`background:${colors.secondary}`)
  expect(css).not.toContain(`background:${colors.link}`)
})
