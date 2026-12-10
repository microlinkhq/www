import React from 'react'
import { expect, test, vi } from 'vitest'

import { CurrencyProvider } from '../../../../../src/components/hook/use-currency'
import Plans from '../../../../../src/components/patterns/Plans/Plans'
import { headingsOf } from '../../../../utils/headings'
import { renderMarkup } from '../../../../utils/render-markup'

vi.mock('components/hook/use-oss-total-stars', () => ({
  useOssTotalStars: () => 0
}))

const viewport = vi.hoisted(() => ({ breakpoint: 2 }))

vi.mock('components/hook/use-breakpoint', async importOriginal => {
  const { useBreakpoint } = await importOriginal()
  return {
    useBreakpoint: () => viewport.breakpoint ?? useBreakpoint()
  }
})

const PHONE = 0
const DESKTOP = 2

const PLAN_NAMES = ['Free', 'Pro', 'Business &amp; Enterprise']

test.each([
  ['under a section title by default', {}, 3],
  ['as page sections when asked to', { nameAs: 'h2' }, 2]
])('plan names are headings %s', (_, props, level) => {
  const markup = renderMarkup(
    <CurrencyProvider>
      <Plans {...props} />
    </CurrencyProvider>,
    { url: '/pricing' }
  )
  expect(headingsOf(markup)).toEqual(PLAN_NAMES.map(text => ({ level, text })))
})

test('the mobile plan switcher is a tablist wired to the plan cards', () => {
  viewport.breakpoint = PHONE
  const markup = renderMarkup(
    <CurrencyProvider>
      <Plans />
    </CurrencyProvider>,
    { url: '/pricing' }
  )
  expect(markup).toMatch(/role="tablist"[^>]*aria-label="Pricing plans"/)
  const tabs = [
    ...markup.matchAll(
      /<button[^>]*role="tab"[^>]*aria-selected="(true|false)"[^>]*aria-controls="([^"]+)"[^>]*>([^<]*)/g
    )
  ].map(([, selected, panel, label]) => [label, panel, selected])
  expect(tabs).toEqual([
    ['Free', 'panel-free', 'false'],
    ['Pro', 'panel-pro', 'true'],
    ['Business &amp; Enterprise', 'panel-enterprise', 'false']
  ])
  for (const [, panel] of tabs) {
    const plan = panel.replace('panel-', '')
    expect(markup).toMatch(
      new RegExp(
        `id="${panel}"[^>]*role="tabpanel"[^>]*aria-labelledby="plan-tab-${plan}"`
      )
    )
    expect(markup).toContain(`id="plan-tab-${plan}"`)
  }
})

test('on desktop, where the plan tabs are hidden, the cards are not tab panels', () => {
  viewport.breakpoint = DESKTOP
  const markup = renderMarkup(
    <CurrencyProvider>
      <Plans />
    </CurrencyProvider>,
    { url: '/pricing' }
  )
  for (const plan of ['free', 'pro', 'enterprise']) {
    expect(markup).toContain(`id="panel-${plan}"`)
  }
  expect(markup).not.toContain('role="tabpanel"')
  expect(markup).not.toContain('aria-labelledby="plan-tab-')
})

test('the server markup, before the viewport is known, matches the desktop markup', () => {
  viewport.breakpoint = undefined
  const markup = renderMarkup(
    <CurrencyProvider>
      <Plans />
    </CurrencyProvider>,
    { url: '/pricing' }
  )
  expect(markup).toContain('id="panel-pro"')
  expect(markup).not.toContain('role="tabpanel"')
})
