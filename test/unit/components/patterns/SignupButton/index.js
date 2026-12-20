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

test('a call site cannot override variant, tag, or component', () => {
  const withVariant = render({ variant: 'default' })
  expect(withVariant.css).toContain(`background:${colors.secondary}`)
  expect(withVariant.css).not.toContain(`background:${colors.link}`)

  const withAs = render({ as: 'button' })
  expect(withAs.html).toMatch(/^<a\b/)
  expect(withAs.html).not.toContain('<button')

  const withForwardedAs = render({ forwardedAs: 'button' })
  expect(withForwardedAs.html).toMatch(/^<a\b/)
  expect(withForwardedAs.html).not.toContain('as="button"')

  const withComponent = render({ component: 'span' })
  expect(withComponent.html).toMatch(/^<a\b/)
  expect(withComponent.html).not.toContain('<span')
  expect(withComponent.css).toContain(`background:${colors.secondary}`)

  const withStyle = render({ style: { background: 'blue' } })
  expect(withStyle.html).not.toContain('style=')
})
