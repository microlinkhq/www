import React from 'react'
import { describe, expect, test } from 'vitest'

import { Credits } from '../../../../../src/components/pages/scraperapi/credits'
import { CREDITS } from '../../../../../src/components/pages/scraperapi/shared'
import { AlternativeCreditCosts } from '../../../../../src/components/patterns/ProductStory/alternative-credit-costs?css-prop'
import { renderStyles, styleOf } from '../../../../utils/render-styles'

const { html, css } = renderStyles(<Credits />)
const styled = renderStyles(<AlternativeCreditCosts {...CREDITS} />)
const tags = (markup, name) =>
  markup.match(new RegExp(`<${name}\\b[^>]*>`, 'g'))
const bodyRows = markup =>
  [...markup.split('<tbody>')[1].matchAll(/<tr\b[^>]*>(.*?)<\/tr>/g)].map(
    ([, row]) =>
      [...row.matchAll(/<t[hd]\b[^>]*>(.*?)<\/t[hd]>/g)].map(([, cell]) => cell)
  )
const alignmentOf = tag => styleOf(tag, styled.css, 'text-align')

describe('scraperapi credit table', () => {
  test('lists every request with its credits and pages', () => {
    expect(tags(html, 'tr')).toHaveLength(CREDITS.rows.length + 1)
    for (const { credits, pages } of CREDITS.rows) {
      expect(html).toContain(`>${credits}</td>`)
      expect(html).toContain(`>${pages}</td>`)
    }
  })

  test('puts each value under its own column', () => {
    expect(bodyRows(styled.html)).toEqual(
      CREDITS.rows.map(({ config, credits, pages }) => [config, credits, pages])
    )
  })

  test('marks each row with its request as the row header', () => {
    for (const { config } of CREDITS.rows) {
      expect(html).toContain(`<th scope="row">${config}</th>`)
    }
  })

  test('aligns every column but the first to the right', () => {
    const [first, ...rest] = tags(styled.html, 'th').slice(
      0,
      CREDITS.columns.length
    )
    expect(alignmentOf(first)).toBeUndefined()
    expect(rest.map(alignmentOf)).toEqual(['right', 'right'])
    expect(tags(styled.html, 'td').map(alignmentOf)).toEqual(
      Array(CREDITS.rows.length * 2).fill('right')
    )
  })

  test('keeps every row label regular weight', () => {
    expect(css).toMatch(/tbody th,[^{}]*tbody td\{font-weight:400;\}/)
  })
})
