import { beforeEach, describe, expect, test, vi } from 'vitest'
import React from 'react'

import { renderMarkup } from '../../../../utils/render-markup'
import ToolbarDesktopAccount from '../../../../../src/components/patterns/Toolbar/ToolbarDesktopAccount'
import ToolbarMobileAccount from '../../../../../src/components/patterns/Toolbar/ToolbarMobileAccount'

const session = vi.hoisted(() => ({ signedIn: false, account: undefined }))

vi.mock('components/hook/use-dashboard-account', () => ({
  useDashboardAccount: () => session,
  endSession: () => {}
}))

const hrefsOf = html =>
  [...html.matchAll(/href="([^"]+)"/g)].map(
    ([, href]) => new URL(href.replaceAll('&amp;', '&'))
  )

const PLACEMENTS = [
  ['toolbar', ToolbarDesktopAccount],
  ['toolbar-mobile', ToolbarMobileAccount]
]

describe.each(PLACEMENTS)('%s sign-up', (ctaLocation, Account) => {
  const render = () => renderMarkup(<Account ctaLocation={ctaLocation} />)

  beforeEach(() => {
    session.signedIn = false
  })

  test('a signed-out visitor can go straight to the sign-up page', () => {
    const html = render()
    const signUp = hrefsOf(html).find(({ pathname }) => pathname === '/signup')
    expect(signUp.searchParams.get('cta')).toBe(`${ctaLocation}:sign-up`)
    expect(html).toContain('Start for free')
  })

  test('a returning customer can still sign in', () => {
    const signIn = hrefsOf(render()).find(
      ({ pathname }) => pathname === '/login'
    )
    expect(signIn.searchParams.get('cta')).toBe(`${ctaLocation}:sign-in`)
  })
})

test('a signed-in customer does not see the sign-up button on mobile', () => {
  session.signedIn = true
  const html = renderMarkup(
    <ToolbarMobileAccount ctaLocation='toolbar-mobile' />
  )
  expect(html).not.toContain('Start for free')
})
