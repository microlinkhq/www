import React from 'react'
import { describe, expect, test, vi } from 'vitest'

import { CurrencyContext } from '../../../../../src/components/hook/use-currency'
import Plans, {
  cardRowFor
} from '../../../../../src/components/patterns/Plans/Plans'
import { FREE_PLAN_REQUESTS_PER_DAY } from '../../../../../src/helpers/free-tier'
import { headingsOf } from '../../../../utils/headings'
import { renderMarkup, textOf } from '../../../../utils/render-markup'

vi.mock('components/hook/use-oss-total-stars', () => ({
  useOssTotalStars: () => 0
}))

const renderPlans = (currency, region) =>
  renderMarkup(
    <CurrencyContext.Provider value={[currency, region]}>
      <Plans />
    </CurrencyContext.Provider>,
    { url: '/pricing' }
  )

const starterCard = markup =>
  markup.match(/<[^>]*id="panel-india"[\s\S]*?(?=<[^>]*id="panel-pro")/)?.[0]

describe('pricing page plans', () => {
  test('a visitor in India sees a Starter card between Free and Pro', () => {
    const markup = renderPlans('USD', 'IN')
    expect(headingsOf(markup).map(({ text }) => text)).toEqual([
      'Free',
      'Starter',
      'Pro',
      'Business &amp; Enterprise'
    ])
    expect(markup).toContain('id="plan-tab-india"')
    const card = textOf(starterCard(markup))
    expect(card).toContain('$ 4 /month')
    expect(card).toContain('1,000 requests per month')
    expect(card).toContain('1,000 requests / month')
    expect(card).toContain(
      `No daily cap, the free key stops at ${FREE_PLAN_REQUESTS_PER_DAY} a day`
    )
    expect(card).toContain('Automatic proxy resolution')
    expect(card).toContain('90 second requests, not 30')
  })

  test('four cards stack in one centered column on tablets', () => {
    const { flexDirection, alignItems, width } = cardRowFor(true)
    expect([flexDirection[2], alignItems[2], width[2]]).toEqual([
      'column',
      'stretch',
      '380px'
    ])
  })

  test('three cards keep their row on tablets', () => {
    const { flexDirection, alignItems, width } = cardRowFor(false)
    expect([flexDirection[2], alignItems[2], width[2]]).toEqual([
      'row',
      'flex-start',
      '100%'
    ])
  })

  test('the Starter price follows the chosen currency', () => {
    const card = textOf(starterCard(renderPlans('EUR', 'IN')))
    expect(card).toContain('€ 4 /month')
    expect(card).not.toContain('$')
  })

  test('the Starter buy link carries requests=1000 to the dashboard buy dialog', () => {
    const card = starterCard(renderPlans('USD', 'IN'))
    const href = card.match(/href="([^"]*redirect=[^"]*)"/)[1]
    expect(href).toContain('https://dashboard.microlink.io/signup?')
    expect(href).toContain('redirect=/plans/create')
    expect(
      new URL(href.replaceAll('&amp;', '&')).searchParams.get('requests')
    ).toBe('1000')
  })

  test.each([
    ['USD', undefined],
    ['EUR', undefined],
    ['USD', 'US']
  ])('%s with region %s sees no Starter card', (currency, region) => {
    const markup = renderPlans(currency, region)
    expect(markup).not.toContain('panel-india')
    expect(markup).not.toContain('Starter')
    expect(headingsOf(markup).map(({ text }) => text)).toEqual([
      'Free',
      'Pro',
      'Business &amp; Enterprise'
    ])
  })

  test('the Free card states the free key daily quota', () => {
    expect(textOf(renderPlans('USD', undefined))).toContain(
      `${FREE_PLAN_REQUESTS_PER_DAY} requests per day`
    )
  })
})
