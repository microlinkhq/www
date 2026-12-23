import React from 'react'
import { describe, expect, test, vi } from 'vitest'

import BuildVsBuy from '../../../../../src/components/pages/pricing/build-vs-buy'
import Capabilities from '../../../../../src/components/pages/pricing/capabilities'
import Comparison from '../../../../../src/components/pages/pricing/comparison'
import { colors } from '../../../../../src/theme'
import { renderStyles } from '../../../../utils/render-styles'

vi.mock('components/elements/Text', async importOriginal => {
  const { compileCssProp } = await import('../../../../utils/compile-css-prop')
  return compileCssProp(await importOriginal())
})
vi.mock('components/icons/Lucide', async importOriginal => {
  const { compileCssProp } = await import('../../../../utils/compile-css-prop')
  return compileCssProp(await importOriginal())
})

const PLAN_NAMES = ['Free', 'Pro', 'Business', 'Enterprise']
const PRO_COLUMN = [false, true, false, false]

const declarationsOf = (tag, css) => {
  const [, classNames = ''] = tag.match(/class="([^"]*)"/) ?? []
  return classNames
    .split(' ')
    .map(name => css.match(new RegExp(`\\.${name}\\{([^}]*)\\}`))?.[1] ?? '')
    .join(';')
}

const lastValue = (declarations, property) =>
  [...declarations.matchAll(new RegExp(`(?:^|;)${property}:([^;]*)`, 'g'))].at(
    -1
  )?.[1]

const styleOf = (tag, css, property) =>
  lastValue(declarationsOf(tag, css), property)

describe('pricing comparison', () => {
  const { html, css } = renderStyles(<Comparison />, { url: '/pricing' })
  const tagsWithRole = role =>
    html.match(new RegExp(`<\\w+[^>]*role="${role}"[^>]*>`, 'g'))

  const cellsOfRow = label => {
    const row = html
      .split('role="row"')
      .find(chunk => chunk.includes(`>${label}<`))
    return row.split('role="cell"').slice(1)
  }

  const marksOfRow = label =>
    cellsOfRow(label).map(
      cell => cell.match(/aria-label="(Included|Not included)"/)?.[1]
    )

  test('marks what each plan includes and what it does not', () => {
    expect(marksOfRow('Dedicated endpoint')).toEqual([
      'Not included',
      'Not included',
      'Not included',
      'Included'
    ])
    expect(marksOfRow('Custom cache key')).toEqual(
      PLAN_NAMES.map(() => 'Included')
    )
    expect(marksOfRow('SLA')).toEqual(PLAN_NAMES.map(() => undefined))
  })

  test('highlights the Pro column of the table', () => {
    const [, ...planHeaders] = tagsWithRole('columnheader')
    expect(
      planHeaders.map(tag => styleOf(tag, css, 'color') === colors.secondary)
    ).toEqual(PRO_COLUMN)

    const cells = tagsWithRole('cell')
    const highlighted = cells.map(
      tag => styleOf(tag, css, 'background-color') === colors.pink0
    )
    expect(highlighted).toEqual(cells.map((_, i) => PRO_COLUMN[i % 4]))
  })

  test('highlights the Pro card on small screens', () => {
    const titles = PLAN_NAMES.map(name => {
      const [match] = [
        ...html.matchAll(
          new RegExp(`<div[^>]*class="[^"]*"[^>]*>${name}<`, 'g')
        )
      ].at(-1)
      return match
    })
    expect(titles.map(tag => styleOf(tag, css, 'color'))).toEqual(
      PRO_COLUMN.map(isPro => (isPro ? colors.secondary : colors.black))
    )
    expect(titles.map(tag => styleOf(tag, css, 'background-color'))).toEqual(
      PRO_COLUMN.map(isPro => (isPro ? colors.pink0 : colors.white))
    )
  })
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

test('every pricing capability links its documentation', () => {
  const { html } = renderStyles(<Capabilities />, { url: '/pricing' })
  const links = [...html.matchAll(/href="([^"]*)"/g)].map(([, href]) => href)
  expect(links).toEqual([
    '/features/ttl',
    '/features/headers',
    '/features/proxy',
    '/features/adblock',
    '/features/automation',
    '/docs/api/parameters/screenshot/animated'
  ])
})
