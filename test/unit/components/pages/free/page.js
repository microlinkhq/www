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
    expect(html).toContain('Copy prompt for the Markdown API')
  })

  test('a screen reader hears the price of each row', () => {
    const html = renderMarkup(
      <ApiRow api={markdown} isOpen={false} onToggle={() => {}} />
    )
    expect(html).toContain(
      'aria-describedby="api-markdown-details api-markdown-price"'
    )
    expect(html).toContain('id="api-markdown-price"')
  })

  test('a row without a live call shows its code', () => {
    const search = APIS.find(({ id }) => id === 'search')
    const html = renderMarkup(
      <ApiRow api={search} isOpen onToggle={() => {}} />
    )
    expect(textOf(html)).toContain('Search.js')
    expect(html).not.toContain('<pre>undefined</pre>')
  })

  test('a closed row hides its panel and renders nothing in it', () => {
    const html = renderMarkup(
      <ApiRow api={markdown} isOpen={false} onToggle={() => {}} />
    )
    expect(html).toContain('<div id="api-markdown" hidden=""></div>')
  })

  test.each([
    [false, 'lucide-plus', 'lucide-minus'],
    [true, 'lucide-minus', 'lucide-plus']
  ])('a row with isOpen=%s draws %s', (isOpen, shown, hidden) => {
    const html = renderMarkup(
      <ApiRow api={markdown} isOpen={isOpen} onToggle={() => {}} />
    )
    expect(html).toContain(shown)
    expect(html).not.toContain(hidden)
  })

  test('the crossed out price is what one request costs on the entry plan', () => {
    const { monthlyPrice, reqsPerMonthTotal } = DEFAULT_PLAN
    expect(Number(PAID_REQUEST_PRICE.slice(1)) * reqsPerMonthTotal).toBeCloseTo(
      monthlyPrice.USD,
      0
    )
  })
})
