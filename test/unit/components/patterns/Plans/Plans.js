import React from 'react'
import { describe, expect, test, vi } from 'vitest'

import { CurrencyContext } from '../../../../../src/components/hook/use-currency'
import Plans, {
  paidCardWidth,
  paidPlansFor
} from '../../../../../src/components/patterns/Plans/Plans'
import { INDIA_PLAN, PLANS } from '../../../../../src/helpers/pro-plans'
import { FREE_PLAN_REQUESTS_PER_DAY } from '../../../../../src/helpers/free-tier'
import { headingsOf } from '../../../../utils/headings'
import { renderMarkup, textOf } from '../../../../utils/render-markup'
import { renderStyles, styleOf } from '../../../../utils/render-styles'
import { PLAN_CARD_MAX_WIDTH } from '../../../../../src/components/patterns/Plans/shared'

vi.mock('components/elements/Flex', async importOriginal => {
  const { compileCssProp } = await import('../../../../utils/compile-css-prop')
  return compileCssProp(await importOriginal())
})
vi.mock('components/patterns/Checkout', async importOriginal => {
  const { default: Checkout } = await importOriginal()
  return {
    default: props => <Checkout data-variant={props.variant} {...props} />
  }
})

vi.mock('components/hook/use-oss-total-stars', () => ({
  useOssTotalStars: () => 0
}))

const PLAN_NAMES = [
  'Hobby',
  'Plus',
  'Pro',
  'Growth',
  'Scale',
  'Free',
  'Business &amp; Enterprise'
]

const renderPlans = (currency = 'USD', region, props = {}) =>
  renderMarkup(
    <CurrencyContext.Provider value={[currency, region]}>
      <Plans {...props} />
    </CurrencyContext.Provider>,
    { url: '/pricing' }
  )

const cardOf = (markup, id) =>
  markup.match(
    new RegExp(`<[^>]*id="plan-${id}"[\\s\\S]*?(?=<[^>]*id="plan-|$)`)
  )?.[0]

const buyParamsOf = card =>
  new URL(
    card.match(/href="([^"]*redirect=[^"]*)"/)[1].replaceAll('&amp;', '&')
  )

test.each([
  ['under a section title by default', {}, 3],
  ['as page sections when asked to', { nameAs: 'h2' }, 2]
])('plan names are headings %s', (_, props, level) => {
  expect(headingsOf(renderPlans('USD', undefined, props))).toEqual(
    PLAN_NAMES.map(text => ({ level, text }))
  )
})

test('every plan is on the page at once, with no tabs to switch', () => {
  const markup = renderPlans()
  expect(markup).not.toContain('role="tab')
  for (const { id } of PLANS) expect(markup).toContain(`id="plan-${id}"`)
})

describe.each([
  ['USD', '$'],
  ['EUR', '€']
])('paid plan cards in %s', (currency, symbol) => {
  test.each([
    ['hobby', 19, '2,000', '9.50', '2000'],
    ['plus', 59, '10,000', '5.90', '10000'],
    ['pro', 99, '25,000', '3.96', '25000'],
    ['growth', 399, '300,000', '1.33', '300000'],
    ['scale', 749, '750,000', '1.00', '750000']
  ])('%s', (id, price, volume, rate, requests) => {
    const card = cardOf(renderPlans(currency), id)
    const text = textOf(card)
    expect(text).toContain(`${symbol} ${price} /month`)
    expect(text).toContain(`${volume} requests / month`)
    expect(text.replace(`${symbol} ${rate}`, `${symbol}${rate}`)).toContain(
      `${symbol}${rate} per 1,000 requests`
    )
    const url = buyParamsOf(card)
    expect(url.searchParams.get('redirect')).toBe('/plans/create')
    expect(url.searchParams.get('requests')).toBe(requests)
  })
})

test('the paid plans list what they all include', () => {
  const text = textOf(renderPlans())
  expect(text).toContain('Every paid plan includes')
  expect(text).toContain('Automatic proxy resolution')
  expect(text).toContain('Priority email support')
  expect(text).toContain('90 second requests, not 30')
  expect(text).toContain(
    `No daily cap, the free key stops at ${FREE_PLAN_REQUESTS_PER_DAY} a day`
  )
})

test('the Free card states the free key daily quota', () => {
  expect(textOf(renderPlans())).toContain(
    `${FREE_PLAN_REQUESTS_PER_DAY} requests per day`
  )
})

describe('for a visitor in India', () => {
  test('a Starter card joins the five plans, ahead of Hobby', () => {
    expect(paidPlansFor('IN')).toEqual([INDIA_PLAN, ...PLANS])
    expect(headingsOf(renderPlans('USD', 'IN')).map(h => h.text)).toEqual([
      'Starter',
      ...PLAN_NAMES
    ])
  })

  test.each([
    ['USD', '$ 4 /month'],
    ['EUR', '€ 4 /month']
  ])('the Starter card sells 1,000 requests in %s', (currency, price) => {
    const card = cardOf(renderPlans(currency, 'IN'), 'india-1k')
    expect(textOf(card)).toContain(price)
    expect(textOf(card)).toContain('1,000 requests / month')
    expect(buyParamsOf(card).searchParams.get('requests')).toBe('1000')
  })

  test.each([
    ['USD', undefined],
    ['EUR', undefined],
    ['USD', 'US']
  ])('%s with region %s sees no Starter card', (currency, region) => {
    expect(renderPlans(currency, region)).not.toContain('Starter')
  })
})

test('five cards share one desktop row, and six make two rows of three', () => {
  expect(paidCardWidth(PLANS.length).at(-1)).toBe('calc(20.000% - 13px)')
  expect(paidCardWidth(paidPlansFor('IN').length).at(-1)).toBe(
    'calc(33.333% - 11px)'
  )
  expect(paidCardWidth(PLANS.length)[0]).toBe('100%')
})

test('only the Pro card and its button are styled as featured', () => {
  const markup = renderPlans()
  const cardClassOf = id =>
    cardOf(markup, id).match(/^<[^>]*class="([^"]*)"/)[1]

  for (const { id } of PLANS) {
    const isPro = id === 'pro'
    expect(cardClassOf(id) === cardClassOf('hobby'), `${id} card`).toBe(!isPro)
    expect(cardOf(markup, id).includes('data-variant="featured"'), id).toBe(
      isPro
    )
  }
})

test('each paid card slot stops at the card width, so the row stays centered', () => {
  const { html, css } = renderStyles(<Plans />, { url: '/pricing' })
  const slots = [
    ...html.matchAll(/(<div[^>]*>)<div[^>]*id="plan-(?!free|enterprise)/g)
  ]
  expect(slots).toHaveLength(PLANS.length)
  for (const [, slot] of slots) {
    expect(styleOf(slot, css, 'max-width')).toBe(PLAN_CARD_MAX_WIDTH)
  }
})
