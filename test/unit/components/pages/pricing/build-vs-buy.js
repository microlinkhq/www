import React from 'react'
import { describe, expect, test, vi } from 'vitest'

import BuildVsBuy from '../../../../../src/components/pages/pricing/build-vs-buy'
import { colors } from '../../../../../src/theme'
import { renderStyles, styleOf } from '../../../../utils/render-styles'

vi.mock('components/elements/Text', async importOriginal => {
  const { compileCssProp } = await import('../../../../utils/compile-css-prop')
  return compileCssProp(await importOriginal())
})
vi.mock('components/icons/Lucide', async importOriginal => {
  const { compileCssProp } = await import('../../../../utils/compile-css-prop')
  return compileCssProp(await importOriginal())
})

describe('pricing build versus buy', () => {
  const { html, css } = renderStyles(<BuildVsBuy />, { url: '/pricing' })
  const [build, buy] = html.split('Use Microlink')

  const BULLET =
    /(<\w+[^>]*>)<svg[^>]*lucide-(check|x)\b[\s\S]*?<\/svg><\/\w+>(<\w+[^>]*>)/g

  const bulletsOf = card =>
    [...card.matchAll(BULLET)].map(([, iconBox, icon, text]) => ({
      icon,
      iconColor: styleOf(iconBox, css, 'color'),
      textColor: styleOf(text, css, 'color')
    }))

  test.each([
    [
      'crosses out what running it yourself costs',
      build,
      'x',
      'black40',
      'black70'
    ],
    ['checks what Microlink gives', buy, 'check', 'secondary', 'black']
  ])('%s', (_, card, icon, iconColor, textColor) => {
    const bullets = bulletsOf(card)
    expect(bullets).toHaveLength(5)
    for (const bullet of bullets) {
      expect(bullet).toEqual({
        icon,
        iconColor: colors[iconColor],
        textColor: colors[textColor]
      })
    }
  })
})
