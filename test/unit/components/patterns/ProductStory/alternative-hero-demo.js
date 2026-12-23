import React from 'react'
import { expect, test, vi } from 'vitest'

import { HeroLiveDemo } from '../../../../../src/components/patterns/ProductStory/alternative-hero-demo'
import { fontSizes } from '../../../../../src/theme'
import { renderStyles, rulesOf, styleOf } from '../../../../utils/render-styles'

vi.mock('components/elements/Text', async importOriginal => {
  const { compileCssProp } = await import('../../../../utils/compile-css-prop')
  return compileCssProp(await importOriginal())
})

const rendered = props =>
  renderStyles(
    <HeroLiveDemo
      intro='Try it'
      href='https://api.microlink.io'
      ariaLabel='Run it'
      {...props}
    >
      Run
    </HeroLiveDemo>
  )

const linkRules = props => rulesOf(rendered(props), 'aria-label="Run it"')

const lineSize = props => {
  const { html, css } = rendered(props)
  const [line] = html.match(/<div[^>]*>(?=<a )/)
  return styleOf(line, css, 'font-size')
}

test('the live link sizes itself unless told to follow its line', () => {
  expect(linkRules()).toContain(`font-size:${fontSizes[0]}`)
  expect(linkRules({ linkFontSize: null })).not.toContain('font-size')
})

test('the line holding the live link takes the size it is given', () => {
  expect(lineSize()).toBe(fontSizes[1])
  expect(lineSize({ textFontSize: 0 })).toBe(fontSizes[0])
})
