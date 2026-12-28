import React from 'react'
import { describe, expect, test, vi } from 'vitest'

import { APIS } from '../../../../../src/components/pages/free/catalog'
import { CatalogSection } from '../../../../../src/components/pages/free/catalog-section'
import { ApiRow } from '../../../../../src/components/pages/free/api-row'
import { PAID_REQUEST_PRICE } from '../../../../../src/components/pages/free/price'
import { DEFAULT_PLAN } from '../../../../../src/helpers/pro-plans'
import { renderMarkup, textOf } from '../../../../utils/render-markup'

vi.mock(
  'components/patterns/MultiCodeEditor/MultiCodeEditorInteractive',
  () => ({ default: ({ mqlCode }) => <pre>{mqlCode.url}</pre> })
)

const markdown = APIS.find(({ id }) => id === 'markdown')

describe('free API list', () => {
  test('names every API, all closed, before JavaScript runs', () => {
    const html = renderMarkup(<CatalogSection />, {
      url: '/free?group=content&api=markdown'
    })
    APIS.forEach(({ label }) => expect(textOf(html)).toContain(label))
    expect(html.match(/aria-expanded="false"/g)).toHaveLength(APIS.length)
    expect(html).not.toContain('aria-expanded="true"')
  })

  test('an open row shows the call and the fields it returns', () => {
    const html = renderMarkup(
      <ApiRow api={markdown} isOpen onToggle={() => {}} />
    )
    expect(html).toContain('aria-expanded="true"')
    expect(html).toContain(markdown.request.url)
    expect(html).toContain('Copy the Markdown prompt for your agent')
  })

  test('the crossed out price is what one request costs on the entry plan', () => {
    const { monthlyPrice, reqsPerMonthTotal } = DEFAULT_PLAN
    expect(Number(PAID_REQUEST_PRICE.slice(1)) * reqsPerMonthTotal).toBeCloseTo(
      monthlyPrice.USD,
      0
    )
  })
})
