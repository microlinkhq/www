import { readFileSync } from 'node:fs'
import { beforeEach, describe, expect, test, vi } from 'vitest'
import React from 'react'

import { renderMarkup } from '../../../../utils/render-markup'
import { renderStyles } from '../../../../utils/render-styles'
import ToolbarDesktopAccount from '../../../../../src/components/patterns/Toolbar/ToolbarDesktopAccount'
import ToolbarMobileAccount from '../../../../../src/components/patterns/Toolbar/ToolbarMobileAccount'
import { accountMenuMode } from '../../../../../src/helpers/dashboard-account'

const session = vi.hoisted(() => ({ signedIn: false, account: undefined }))

vi.mock('components/hook/use-dashboard-account', () => ({
  useDashboardAccount: () => session,
  endSession: () => {}
}))

vi.mock('components/elements/Button/Button', async importOriginal => {
  const actual = await importOriginal()
  const { compileCssProp } = await import('../../../../utils/compile-css-prop')
  const compiled = compileCssProp({ default: actual.Button })
  return { ...actual, Button: compiled.default }
})

vi.mock(
  '../../../../../src/components/patterns/Toolbar/ToolbarAccountAction',
  async importOriginal => {
    const actual = await importOriginal()
    const { compileCssProp } = await import(
      '../../../../utils/compile-css-prop'
    )
    return compileCssProp(actual)
  }
)

const ACCOUNT = {
  profile: { name: 'Ada', email: 'ada@microlink.io', imageUrl: '' },
  apiKeys: ['dev']
}

const PAID_ACCOUNT = {
  ...ACCOUNT,
  apiKeys: ['dev', 'paid']
}

const HIDDEN_MODES = [
  ['pending', true, undefined],
  ['account', true, ACCOUNT],
  ['paid', true, PAID_ACCOUNT]
]

const hrefsOf = html =>
  [...html.matchAll(/href="([^"]+)"/g)].map(
    ([, href]) => new URL(href.replaceAll('&amp;', '&'))
  )

const signUpAnchor = html => {
  const match = html.match(
    /<a\b[^>]*href="[^"]*\/signup[^"]*"[^>]*>Start for free<\/a>/
  )
  return match ? match[0] : undefined
}

const enclosingDiv = (html, index) => {
  let depth = 0
  for (let i = index; i >= 0; i--) {
    if (html.startsWith('</div>', i)) depth++
    else if (html.startsWith('<div', i)) {
      if (depth === 0) return html.slice(i, html.indexOf('>', i) + 1)
      depth--
    }
  }
}

const signUpBlock = source => {
  const start = source.indexOf('<ToolbarSignUp')
  return source.slice(start, source.indexOf('/>', start) + 2)
}

const PLACEMENTS = [
  ['toolbar', ToolbarDesktopAccount],
  ['toolbar-mobile', ToolbarMobileAccount]
]

const DESKTOP_SOURCE = readFileSync(
  new URL(
    '../../../../../src/components/patterns/Toolbar/ToolbarDesktopAccount.js',
    import.meta.url
  ),
  'utf8'
)
const MOBILE_SOURCE = readFileSync(
  new URL(
    '../../../../../src/components/patterns/Toolbar/ToolbarMobileAccount.js',
    import.meta.url
  ),
  'utf8'
)
const DESKTOP_NAV_SOURCE = readFileSync(
  new URL(
    '../../../../../src/components/patterns/Toolbar/ToolbarDesktopTopLevelNav.js',
    import.meta.url
  ),
  'utf8'
)
const MOBILE_NAV_SOURCE = readFileSync(
  new URL(
    '../../../../../src/components/patterns/Toolbar/ToolbarMobile.js',
    import.meta.url
  ),
  'utf8'
)

describe.each(PLACEMENTS)('%s sign-up', (ctaLocation, Account) => {
  const render = () => renderMarkup(<Account ctaLocation={ctaLocation} />)

  beforeEach(() => {
    session.signedIn = false
    session.account = undefined
  })

  test('a signed-out visitor can go straight to the sign-up page', () => {
    const html = render()
    const anchor = signUpAnchor(html)
    const signUp = hrefsOf(html).find(({ pathname }) => pathname === '/signup')
    expect(anchor).toBeTruthy()
    expect(signUp.searchParams.get('cta')).toBe(`${ctaLocation}:sign-up`)
    expect(anchor).toContain('data-event-location="Toolbar"')
    expect(anchor).toContain('data-event-name="Start for free"')
  })

  test('a returning customer can still sign in', () => {
    const signIn = hrefsOf(render()).find(
      ({ pathname }) => pathname === '/login'
    )
    expect(signIn.searchParams.get('cta')).toBe(`${ctaLocation}:sign-in`)
  })

  test('a failed session still offers sign-up', () => {
    session.signedIn = true
    session.account = null
    expect(signUpAnchor(render())).toBeTruthy()
  })
})

test('desktop puts Sign In before Start for free', () => {
  session.signedIn = false
  session.account = undefined
  const html = renderMarkup(<ToolbarDesktopAccount ctaLocation='toolbar' />)
  expect(html.indexOf('Sign In')).toBeLessThan(html.indexOf('Start for free'))
})

test('mobile puts Start for free above Sign In', () => {
  session.signedIn = false
  session.account = undefined
  const html = renderMarkup(
    <ToolbarMobileAccount ctaLocation='toolbar-mobile' />
  )
  expect(html.indexOf('Start for free')).toBeLessThan(html.indexOf('Sign In'))
})

test('a signed-out desktop visit shows the sign-up layer', () => {
  session.signedIn = false
  session.account = undefined
  const html = renderMarkup(<ToolbarDesktopAccount ctaLocation='toolbar' />)
  const layer = enclosingDiv(html, html.indexOf('Start for free'))
  expect(layer).not.toContain('aria-hidden="true"')
})

test('every toolbar account call site is a tested placement', () => {
  const fromSource = [
    DESKTOP_NAV_SOURCE.match(/ctaLocation='([^']+)'/)[1],
    MOBILE_NAV_SOURCE.match(/ctaLocation='([^']+)'/)[1]
  ]
  expect(PLACEMENTS.map(([cta]) => cta).sort()).toEqual(fromSource.sort())
})

test('signed-in hide cases are the modes that are not sign-in', () => {
  expect(HIDDEN_MODES.map(([mode]) => mode).sort()).toEqual([
    'account',
    'paid',
    'pending'
  ])
  expect(accountMenuMode(undefined, true)).toBe('pending')
  expect(accountMenuMode(ACCOUNT, true)).toBe('account')
  expect(accountMenuMode(PAID_ACCOUNT, true)).toBe('account')
})

test.each(HIDDEN_MODES)(
  'a signed-in desktop %s visit hides the sign-up layer',
  (_mode, signedIn, account) => {
    session.signedIn = signedIn
    session.account = account
    const html = renderMarkup(<ToolbarDesktopAccount ctaLocation='toolbar' />)
    const layer = enclosingDiv(html, html.indexOf('Start for free'))
    expect(layer).toContain('aria-hidden="true"')
    expect(layer).toContain('inert=""')
  }
)

test.each(HIDDEN_MODES)(
  'a signed-in mobile %s visit does not see the sign-up button',
  (_mode, signedIn, account) => {
    session.signedIn = signedIn
    session.account = account
    const html = renderMarkup(
      <ToolbarMobileAccount ctaLocation='toolbar-mobile' />
    )
    expect(html).not.toContain('Start for free')
  }
)

test('mobile stacks Start for free above Sign In', () => {
  session.signedIn = false
  session.account = undefined
  const { html, css } = renderStyles(
    <ToolbarMobileAccount ctaLocation='toolbar-mobile' />
  )
  const signUpClass = signUpAnchor(html)
    .match(/class="([^"]+)"/)[1]
    .split(' ')
    .pop()
  const signInAt = html.indexOf('Sign In')
  const signInOpen = html.lastIndexOf('<div', signInAt)
  const signInClass = html
    .slice(signInOpen, html.indexOf('>', signInOpen))
    .match(/class="([^"]+)"/)[1]
    .split(' ')
    .pop()
  expect(css).toContain(`.${signUpClass}{display:block;margin-top:16px;}`)
  expect(css).toContain('margin-top:8px')
  expect(css).toMatch(new RegExp(`\\.${signInClass}\\{[^}]*margin-top:8px`))
})

test('desktop hides Start for free below 900px', () => {
  session.signedIn = false
  session.account = undefined
  const { html, css } = renderStyles(
    <ToolbarDesktopAccount ctaLocation='toolbar' />
  )
  const anchor = signUpAnchor(html)
  const className = anchor
    .match(/class="([^"]+)"/)[1]
    .split(' ')
    .pop()
  expect(css).toContain(
    `.${className}{display:inline-flex;align-items:center;font-size:14px;padding-left:12px;padding-right:12px;padding-top:0px;padding-bottom:0px;height:36px;min-height:36px;}`
  )
  expect(css).toContain('@media (max-width: 899.98px)')
  expect(css).toMatch(
    new RegExp(
      `@media \\(max-width: 899\\.98px\\)\\{\\.${className}\\{display:none;\\}\\}`
    )
  )
})

test('the desktop account slot still tracks toolbar', () => {
  const signUp = signUpBlock(DESKTOP_SOURCE)
  expect(DESKTOP_NAV_SOURCE).toContain("ctaLocation='toolbar'")
  expect(signUp).toContain('onClick={onClosePanel}')
  expect(signUp).toContain('onMouseEnter={onClosePanel}')
})

test('the mobile account slot still tracks toolbar-mobile', () => {
  expect(MOBILE_NAV_SOURCE).toContain("ctaLocation='toolbar-mobile'")
  expect(signUpBlock(MOBILE_SOURCE)).toContain('onClick={onNavigate}')
})
