import React from 'react'
import { expect, test } from 'vitest'

import { HeroLiveDemo } from '../../../../../src/components/patterns/ProductStory/alternative-hero-demo'
import { fontSizes } from '../../../../../src/theme'
import { renderStyles, rulesOf } from '../../../../utils/render-styles'

const linkRules = props =>
  rulesOf(
    renderStyles(
      <HeroLiveDemo
        intro='Try it'
        href='https://api.microlink.io'
        ariaLabel='Run it'
        {...props}
      >
        Run
      </HeroLiveDemo>
    ),
    'aria-label="Run it"'
  )

test('the live link sizes itself unless told to follow its line', () => {
  expect(linkRules()).toContain(`font-size:${fontSizes[0]}`)
  expect(linkRules({ linkFontSize: null })).not.toContain('font-size')
})
