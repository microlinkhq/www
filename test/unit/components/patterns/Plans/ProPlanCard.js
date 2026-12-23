import React from 'react'
import { describe, expect, test, vi } from 'vitest'
import ProPlanCard from '../../../../../src/components/patterns/Plans/ProPlanCard'
import IndiaPlanCard from '../../../../../src/components/patterns/Plans/IndiaPlanCard'
import { CurrencyProvider } from '../../../../../src/components/hook/use-currency'
import { INDIA_PLAN, PLANS } from '../../../../../src/helpers/pro-plans'
import { mountInFakeDom } from '../../../../utils/fake-dom'
import { renderMarkup } from '../../../../utils/render-markup'

const buyLink = card => {
  const markup = renderMarkup(<CurrencyProvider>{card}</CurrencyProvider>, {
    url: '/pricing'
  })
  return markup.match(/href="([^"]*redirect=\/plans\/create[^"]*)"/)[1]
}

describe('ProPlanCard', () => {
  test('the default plan buys without a volume', () => {
    const markup = renderMarkup(
      <CurrencyProvider>
        <ProPlanCard />
      </CurrencyProvider>,
      { url: '/pricing' }
    )
    expect(markup).toContain('redirect=/plans/create')
    expect(markup).not.toContain('requests=')
  })
})

test('the Starter plan for India buys its own volume', () => {
  expect(buyLink(<IndiaPlanCard />)).toContain(
    `requests=${INDIA_PLAN.reqsPerMonthTotal}`
  )
})

test('a plan above the default buys its own volume', async () => {
  const page = await mountInFakeDom(
    <CurrencyProvider>
      <ProPlanCard />
    </CurrencyProvider>,
    { window: { location: { search: '' } } }
  )
  const [slider] = page.all(node => node.attributes.type === 'range')
  const [buy] = page.all(node =>
    node.attributes.href?.includes('redirect=/plans/create')
  )

  await page.type(slider, String(PLANS.length - 1))

  expect(buy.attributes.href).toContain(
    `requests=${PLANS.at(-1).reqsPerMonthTotal}`
  )
  await page.unmount()
  vi.unstubAllGlobals()
})
