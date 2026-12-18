import React from 'react'
import { ServerStyleSheet } from 'styled-components'
import { describe, expect, test } from 'vitest'

import { Clients } from '../../../../../src/components/pages/integrations/clients'
import { Hero } from '../../../../../src/components/pages/integrations/hero'
import { RISE_IN_STEP_MS } from '../../../../../src/helpers/rise-in'
import { renderMarkup } from '../../../../utils/render-markup'

const stylesOf = element => {
  const sheet = new ServerStyleSheet()
  renderMarkup(sheet.collectStyles(element))
  const styles = sheet.getStyleTags()
  sheet.seal()
  return styles
}

describe('integrations entrance', () => {
  test('the hero and the cards rise one after another', () => {
    const css = stylesOf(<Hero />) + stylesOf(<Clients />)
    const delays = [...css.matchAll(/animation-delay:\s*(\d+)ms/g)].map(
      ([, delay]) => Number(delay)
    )
    expect(delays).toHaveLength(15)
    delays.forEach((delay, index) =>
      expect(delay).toBe((index + 1) * RISE_IN_STEP_MS)
    )
  })

  test('reduced motion fades the hero and the cards instead of lifting them', () => {
    const css = stylesOf(<Hero />) + stylesOf(<Clients />)
    const fade = [
      ...css.matchAll(/@keyframes\s+([\w-]+)\s*\{([\s\S]*?)\}/g)
    ].find(([, , body]) => /opacity:\s*0/.test(body) && !/transform/.test(body))
    expect(fade).toBeTruthy()
    expect(css).toMatch(
      new RegExp(
        `@media \\(prefers-reduced-motion:\\s*reduce\\)[^{]*\\{[^}]*animation-name:\\s*${fade[1]}`
      )
    )
  })
})
