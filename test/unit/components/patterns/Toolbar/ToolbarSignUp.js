import { beforeEach, describe, expect, test, vi } from 'vitest'
import React from 'react'

import { renderMarkup } from '../../../../utils/render-markup'
import { renderStyles } from '../../../../utils/render-styles'
import ToolbarDesktopAccount from '../../../../../src/components/patterns/Toolbar/ToolbarDesktopAccount'
import ToolbarMobileAccount from '../../../../../src/components/patterns/Toolbar/ToolbarMobileAccount'

const session = vi.hoisted(() => ({ signedIn: false, account: undefined }))
const button = vi.hoisted(() => ({ props: undefined }))

vi.mock('components/hook/use-dashboard-account', () => ({
  useDashboardAccount: () => session,
  endSession: () => {}
}))

vi.mock('components/elements/Button/Button', async importOriginal => {
  const actual = await importOriginal()
  const { createElement } = await import('react')
  return {
    ...actual,
    Button: props => {
      button.props = props
      return createElement(actual.Button, props)
    }
  }
})

vi.mock(
  '../../../../../src/components/patterns/Toolbar/ToolbarSignUp',
  async importOriginal => {
    const actual = await importOriginal()
    const { compileCssProp } = await import(
      '../../../../utils/compile-css-prop'
    )
    return compileCssProp(actual)
  }
)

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

const PLACEMENTS = [
  ['toolbar', ToolbarDesktopAccount],
  ['toolbar-mobile', ToolbarMobileAccount]
]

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
    expect(button.props['data-event-location']).toBe('Toolbar')
    expect(button.props['data-event-name']).toBe('Start for free')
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

test('using the desktop sign-up closes the open panel', () => {
  session.signedIn = false
  session.account = undefined
  const onClosePanel = vi.fn()
  renderMarkup(
    <ToolbarDesktopAccount ctaLocation='toolbar' onClosePanel={onClosePanel} />
  )
  button.props.onClick({})
  button.props.onMouseEnter()
  expect(onClosePanel).toHaveBeenCalledTimes(2)
})

test('clicking the mobile sign-up closes the menu', () => {
  session.signedIn = false
  session.account = undefined
  const onNavigate = vi.fn()
  renderMarkup(
    <ToolbarMobileAccount
      ctaLocation='toolbar-mobile'
      onNavigate={onNavigate}
    />
  )
  button.props.onClick({})
  expect(onNavigate).toHaveBeenCalledTimes(1)
})
