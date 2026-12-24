import React from 'react'
import { afterEach, describe, expect, test, vi } from 'vitest'

import { CurrencyContext } from '../../../../../src/components/hook/use-currency'
import Plans, {
  paidPlansFor
} from '../../../../../src/components/patterns/Plans/Plans'
import {
  INDIA_PLAN,
  PLANS,
  pricePerThousand
} from '../../../../../src/helpers/pro-plans'
import {
  FREE_PLAN_CONCURRENT_REQUESTS,
  FREE_PLAN_REQUESTS_PER_DAY
} from '../../../../../src/helpers/free-tier'
import { mountInFakeDom } from '../../../../utils/fake-dom'
import { headingsOf } from '../../../../utils/headings'
import { renderMarkup, textOf } from '../../../../utils/render-markup'
import { renderStyles, styleOf } from '../../../../utils/render-styles'
import { colors, fontWeights } from '../../../../../src/theme'

vi.mock('components/patterns/Checkout', async importOriginal => {
  const { default: Checkout } = await importOriginal()
  return {
    default: props => <Checkout data-variant={props.variant} {...props} />
  }
})

vi.mock('components/hook/use-oss-total-stars', () => ({
  useOssTotalStars: () => 0
}))

const withCurrency = (currency, region, children) => (
  <CurrencyContext.Provider value={[currency, region]}>
    {children}
  </CurrencyContext.Provider>
)

const renderPlans = (currency = 'USD', region, props = {}) =>
  renderMarkup(withCurrency(currency, region, <Plans {...props} />), {
    url: '/pricing'
  })

const cardOf = (markup, id) =>
  markup.match(
    new RegExp(`<[^>]*id="plan-${id}"[\\s\\S]*?(?=<[^>]*id="plan-|$)`)
  )?.[0]

const requestsOf = href =>
  new URL(href.replaceAll('&amp;', '&')).searchParams.get('requests')

const buyHrefOf = card => card.match(/href="([^"]*redirect=[^"]*)"/)[1]

const expectPlanShown = (text, plan, currency, symbol) => {
  expect(text).toContain(`${symbol} ${plan.monthlyPrice[currency]} /month`)
  expect(text).toContain(`${plan.reqsPerMonth} requests / month`)
}

test.each([
  ['under a section title by default', {}, 3],
  ['as page sections when asked to', { nameAs: 'h2' }, 2]
])('three cards, named as headings %s', (_, props, level) => {
  expect(headingsOf(renderPlans('USD', undefined, props))).toEqual(
    ['Free', 'Hobby', 'Business &amp; Enterprise'].map(text => ({
      level,
      text
    }))
  )
})

test('Free, the paid slider and Enterprise sit in that order, with no tabs', () => {
  const markup = renderPlans()
  expect(markup).not.toContain('role="tab')
  const ids = [...markup.matchAll(/id="plan-([\w-]+)"/g)].map(([, id]) => id)
  expect(ids).toEqual(['free', 'paid', 'enterprise'])
})

describe.each([
  ['USD', '$'],
  ['EUR', '€']
])('the paid card in %s', (currency, symbol) => {
  test('opens on Hobby and buys its 2,000 requests', () => {
    const card = cardOf(renderPlans(currency), 'paid')
    const text = textOf(card).replace(`${symbol} 9.50`, `${symbol}9.50`)
    expect(text).toContain(`${symbol} 19 /month`)
    expect(text).toContain('2,000 requests / month')
    expect(text).toContain(`${symbol}9.50 per 1,000 requests`)
    expect(requestsOf(buyHrefOf(card))).toBe('2000')
    expect(textOf(card)).toContain('Get Hobby')
  })
})

describe('the slider', () => {
  afterEach(() => vi.unstubAllGlobals())

  const mountPlans = (currency, region) =>
    mountInFakeDom(withCurrency(currency, region, <Plans />), {
      window: { location: { search: '' } }
    })

  test('has one stop per plan, labelled by volume', () => {
    const markup = renderPlans()
    expect(markup).toMatch(/type="range"[^>]*min="0"[^>]*max="4"/)
    const ticks = PLANS.map(plan => plan.reqsPerMonthPretty)
    expect(ticks).toEqual(['2K', '10K', '25K', '300K', '750K'])
    for (const tick of ticks) expect(markup).toContain(`>${tick}</span>`)
  })

  test.each(PLANS.map((plan, index) => [plan.name, plan, index]))(
    'moved to %s shows its price, rate and buys its volume',
    async (_, plan, index) => {
      const page = await mountPlans('USD')
      const [slider] = page.all(node => node.attributes.type === 'range')
      const [buy] = page.all(node =>
        node.attributes.href?.includes('redirect=/plans/create')
      )

      await page.type(slider, String(index))

      expect(page.text()).toContain(
        `${plan.name}Everything you need to ship your agents to production.$${plan.monthlyPrice.USD}/month`
      )
      expect(page.text()).toContain(`${plan.reqsPerMonth} requests / month`)
      expect(page.text()).toContain(
        `$${pricePerThousand(plan, 'USD')} per 1,000 requests`
      )
      expect(requestsOf(buy.attributes.href)).toBe(
        String(plan.reqsPerMonthTotal)
      )
      expect(buy.textContent).toBe(`Get ${plan.name}`)
      await page.unmount()
    }
  )

  test.each(PLANS.map((plan, index) => [plan.name, plan, index]))(
    'moved to %s fills the track up to its stop and marks its label',
    async (_, plan, index) => {
      const page = await mountPlans('USD')
      const [slider] = page.all(node => node.attributes.type === 'range')

      await page.type(slider, String(index))

      const [fill] = page.all(node => node.style.transform !== undefined)
      expect(fill.style.transform).toBe(`scaleX(${index / (PLANS.length - 1)})`)
      const active = page.all(node => node.attributes['data-active'] === 'true')
      expect(active.map(node => node.textContent)).toEqual([
        plan.reqsPerMonthPretty
      ])
      expect(slider.attributes['aria-label']).toBe('Requests per month')
      expect(slider.attributes['aria-valuetext']).toBe(
        `${plan.reqsPerMonth}, ${plan.name} plan`
      )
      await page.unmount()
    }
  )

  test.each([
    [undefined, 0, 'Hobby', '2,000', 5],
    [undefined, 1, 'Plus', '10,000', 10],
    [undefined, 2, 'Pro', '25,000', 25],
    [undefined, 3, 'Growth', '300,000', 50],
    [undefined, 4, 'Scale', '750,000', 100],
    ['IN', 0, 'Starter', '1,000', 5],
    ['IN', 5, 'Scale', '750,000', 100]
  ])(
    'for region %s, stop %i (%s) lists %s requests a month, %i at a time',
    async (region, stop, name, volume, concurrency) => {
      const page = await mountPlans('USD', region)
      const [slider] = page.all(node => node.attributes.type === 'range')

      await page.type(slider, String(stop))

      const text = page.text()
      expect(text).toContain(`Get ${name}`)
      expect(text.match(/[\d,]+ requests a month/g)).toEqual([
        `${volume} requests a month`
      ])
      expect(text.match(/\d+ requests at a time/g)).toEqual([
        `${FREE_PLAN_CONCURRENT_REQUESTS} requests at a time`,
        `${concurrency} requests at a time`
      ])
      await page.unmount()
    }
  )

  test.each([
    [undefined, 0, 'Hobby', 30, 7],
    [undefined, 1, 'Plus', 30, 7],
    [undefined, 2, 'Pro', 60, 7],
    [undefined, 3, 'Growth', 90, 14],
    [undefined, 4, 'Scale', 90, 14],
    ['IN', 0, 'Starter', 30, 7],
    ['IN', 1, 'Hobby', 30, 7],
    ['IN', 2, 'Plus', 30, 7],
    ['IN', 3, 'Pro', 60, 7],
    ['IN', 4, 'Growth', 90, 14],
    ['IN', 5, 'Scale', 90, 14]
  ])(
    'for region %s, stop %i (%s) lists %i second requests and functions and a %i day cache',
    async (region, stop, name, seconds, days) => {
      const page = await mountPlans('USD', region)
      const [slider] = page.all(node => node.attributes.type === 'range')

      await page.type(slider, String(stop))

      const text = page.text()
      expect(text).toContain(`Get ${name}`)
      expect(text.match(/\d+ second requests/g)).toEqual([
        '30 second requests',
        `${seconds} second requests`
      ])
      expect(text.match(/\d+ second functions/g)).toEqual([
        '10 second functions',
        `${seconds} second functions`
      ])
      expect(text.match(/Cache up to \d+ days/g)).toEqual([
        'Cache up to 7 days',
        `Cache up to ${days} days`
      ])
      await page.unmount()
    }
  )

  test('keeps the plan a visitor picked when India is detected late', async () => {
    const page = await mountPlans('USD')
    const [slider] = page.all(node => node.attributes.type === 'range')

    await page.type(slider, '2')
    await page.rerender(withCurrency('USD', 'IN', <Plans />))

    expect(slider.attributes['aria-valuetext']).toBe('25,000, Pro plan')
    expect(page.text()).toContain('25,000 requests / month')
    await page.unmount()
  })

  test('spreads the labels evenly from one end of the track to the other', async () => {
    const page = await mountPlans('USD')
    const ticks = page.all(node => 'data-active' in node.attributes)
    expect(ticks.map(node => node.style.left)).toEqual([
      '0%',
      '25%',
      '50%',
      '75%',
      '100%'
    ])
    await page.unmount()
  })
})

describe('the slider styles', () => {
  const { html, css } = renderStyles(<Plans />, { url: '/pricing' })
  const [input] = html.match(/<input[^>]*type="range"[^>]*>/)

  test('is at least 44px tall to the touch', () => {
    expect(styleOf(input, css, 'height')).toBe('44px')
    expect(styleOf(input, css, 'touch-action')).toBe('manipulation')
  })

  test.each(['-webkit-slider-thumb', '-moz-range-thumb'])(
    'rings the %s on keyboard focus',
    thumb => {
      expect(css).toMatch(
        new RegExp(
          `:focus-visible::${thumb}\\{[^}]*outline:2px solid ${colors.link}`
        )
      )
    }
  )

  test('lifts the thumb on hover only where a pointer can hover', () => {
    const hovering = css.slice(
      css.indexOf('@media (hover: hover) and (pointer: fine)')
    )
    for (const thumb of ['-webkit-slider-thumb', '-moz-range-thumb']) {
      const rule = new RegExp(`:hover::${thumb}\\{box-shadow:`, 'g')
      expect(css.match(rule)).toHaveLength(1)
      expect(hovering).toMatch(rule)
    }
  })

  test('darkens and bolds the label of the current stop', () => {
    const [tick] = html.match(/<span[^>]*data-active="true"[^>]*>/)
    const names = tick
      .match(/class="([^"]*)"/)[1]
      .split(' ')
      .join('|')
    expect(css).toMatch(
      new RegExp(
        `\\.(${names})\\[data-active="true"\\]\\{color:${colors.black};font-weight:${fontWeights.bold}`
      )
    )
  })

  test('insets the track and its labels by half the thumb', () => {
    const half = `${
      parseInt(css.match(/slider-thumb\{[^}]*?width:(\d+)px/)[1]) / 2
    }px`
    const [tick] = html.match(/<span[^>]*data-active="true"[^>]*>/)
    const before = html.slice(0, html.indexOf(tick))
    const [row] = before.match(
      /<div[^>]*aria-hidden="true"[^>]*>(?![\s\S]*<div)/
    )
    const [track] = html
      .slice(0, html.indexOf(input))
      .match(/<div[^>]*>(?=<div[^>]*style="transform)/)
    for (const element of [row, track]) {
      expect(styleOf(element, css, 'margin-left')).toBe(half)
      expect(styleOf(element, css, 'margin-right')).toBe(half)
    }
  })

  test.each(['-webkit-slider-thumb', '-moz-range-thumb'])(
    'counts the border inside the size of the %s',
    thumb => {
      expect(css).toMatch(
        new RegExp(`::${thumb}\\{[^}]*box-sizing:border-box;`)
      )
    }
  )

  test('outlines the track when the system forces its own colors', () => {
    expect(css).toMatch(
      /@media \(forced-colors: active\)\{\.\w+\{border:1px solid CanvasText;\}\}/
    )
  })

  test('keeps the tick labels readable on white', () => {
    const [tick] = html.match(/<span[^>]*data-active="false"[^>]*>/)
    expect(styleOf(tick, css, 'color')).toBe(colors.black60)
  })
})

test('the paid card lists the real limits of the selected plan', () => {
  const text = textOf(cardOf(renderPlans(), 'paid'))
  expect(text).toContain('Everything in Free, plus:')
  expect(text).toContain('2,000 requests a month')
  expect(text).toContain('5 requests at a time')
  expect(text).toContain('30 second requests')
  expect(text).toContain('30 second functions')
  expect(text).toContain('Cache up to 7 days')
  expect(text).not.toMatch(/, not \d/)
  expect(text).toContain('99.9% uptime SLA')
  expect(text).toContain('Priority email support')
  expect(text).toContain('Cancel anytime · No setup fees')
})

test('the Free card lists the real limits of the free key', () => {
  const text = textOf(cardOf(renderPlans(), 'free'))
  expect(text).toContain(`${FREE_PLAN_REQUESTS_PER_DAY} requests per day`)
  expect(text).toContain(`${FREE_PLAN_REQUESTS_PER_DAY} requests a day`)
  expect(text).toContain(`${FREE_PLAN_CONCURRENT_REQUESTS} requests at a time`)
  expect(text).toContain('30 second requests')
  expect(text).toContain('10 second functions')
  expect(text).toContain('Cache up to 7 days')
})

test('only the paid card buy button is featured', () => {
  const markup = renderPlans()
  expect(markup.match(/data-variant="featured"/g)).toHaveLength(1)
  expect(cardOf(markup, 'paid')).toContain('data-variant="featured"')
})

describe('for a visitor in India', () => {
  test('Starter is the first stop on the slider, ahead of Hobby', () => {
    expect(paidPlansFor('IN')).toEqual([INDIA_PLAN, ...PLANS])
    const markup = renderPlans('USD', 'IN')
    expect(markup).toMatch(/type="range"[^>]*min="0"[^>]*max="5"/)
    expect(markup).toContain('>1K</span>')
  })

  test.each([
    ['USD', '$'],
    ['EUR', '€']
  ])(
    'the paid card opens on Starter, 1,000 requests in %s',
    (currency, symbol) => {
      const markup = renderPlans(currency, 'IN')
      const card = cardOf(markup, 'paid')
      expect(headingsOf(markup).map(h => h.text)[1]).toBe('Starter')
      expectPlanShown(textOf(card), INDIA_PLAN, currency, symbol)
      expect(requestsOf(buyHrefOf(card))).toBe('1000')
    }
  )

  test.each([
    ['USD', undefined],
    ['EUR', undefined],
    ['USD', 'US']
  ])('%s with region %s never offers Starter', (currency, region) => {
    const markup = renderPlans(currency, region)
    expect(markup).not.toContain('Starter')
    expect(markup).not.toContain('>1K</span>')
  })
})

test('the paid card claims only what the free key lacks', () => {
  const text = textOf(cardOf(renderPlans(), 'paid'))
  for (const freeFeature of [
    'Automatic proxy resolution',
    'Configurable TTL',
    'Custom HTTP headers',
    'Custom cache key'
  ]) {
    expect(text).not.toContain(freeFeature)
  }
})
