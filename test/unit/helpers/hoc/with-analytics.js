import { beforeEach, describe, expect, test, vi } from 'vitest'
import React, { createRef, forwardRef, memo } from 'react'
import styled, { isStyledComponent } from 'styled-components'

import { withAnalytics } from '../../../../src/helpers/hoc/with-analytics'
import { Button } from '../../../../src/components/elements/Button/Button'
import { LinkBase } from '../../../../src/components/elements/Link/base'
import { LinkSolid } from '../../../../src/components/elements/Link/solid'
import AsideNavLink from '../../../../src/components/patterns/Aside/NavLink'
import ToolbarNavLink from '../../../../src/components/patterns/Toolbar/NavLink'
import {
  AccountItemButton,
  AccountItemLink,
  UpgradeItemLink
} from '../../../../src/components/patterns/Toolbar/ToolbarAccountItems'
import { renderMarkup } from '../../../utils/render-markup'

const trackEvent = vi.hoisted(() => vi.fn())

vi.mock('helpers/gtag', () => ({ trackEvent }))

const EVENT = {
  'data-event-name': 'Start for free',
  'data-event-location': 'Toolbar'
}

const innerElement = (Component, props, ref = null) =>
  Component.render(props, ref)

const innerProps = (Component, props) => innerElement(Component, props).props

const named = (Component, displayName) => {
  Component.displayName = displayName
  return Component
}

beforeEach(() => trackEvent.mockClear())

describe.each([
  ['a plain function', named(props => <button {...props} />, 'PlainButton')],
  [
    'a forwardRef component',
    named(
      forwardRef((props, ref) => <button ref={ref} {...props} />),
      'ForwardButton'
    )
  ],
  [
    'a memo component',
    named(
      memo(props => <button {...props} />),
      'MemoButton'
    )
  ],
  ['a styled component', named(styled.a``, 'StyledAnchor')]
])('withAnalytics over %s', (_kind, Component) => {
  const Wrapped = withAnalytics(Component)

  test('a click sends the event and still runs the handler', () => {
    const onClick = vi.fn()
    const click = {}
    innerProps(Wrapped, { ...EVENT, onClick }).onClick(click)
    expect(trackEvent).toHaveBeenCalledExactlyOnceWith('ui click', {
      name: 'Start for free',
      location: 'Toolbar'
    })
    expect(onClick).toHaveBeenCalledExactlyOnceWith(click)
  })

  test.each([
    ['neither attribute', {}],
    ['only data-event-name', { 'data-event-name': EVENT['data-event-name'] }],
    [
      'only data-event-location',
      { 'data-event-location': EVENT['data-event-location'] }
    ]
  ])('a click with %s sends nothing', (_case, eventProps) => {
    const onClick = vi.fn()
    const click = {}
    innerProps(Wrapped, { ...eventProps, onClick }).onClick(click)
    expect(trackEvent).not.toHaveBeenCalled()
    expect(onClick).toHaveBeenCalledExactlyOnceWith(click)
  })

  test('forwards refs, keeps its own displayName, and does not inherit styled statics', () => {
    const ref = createRef()
    expect(innerElement(Wrapped, EVENT, ref).ref).toBe(ref)
    expect(Wrapped.displayName).toBe(`withAnalytics(${Component.displayName})`)
    expect(isStyledComponent(Wrapped)).toBe(false)
    expect(renderMarkup(<Wrapped {...EVENT}>Go</Wrapped>)).not.toContain(
      'data-event'
    )
  })
})

test('derives displayName from displayName, function name, or fallback', () => {
  function NamedButton () {
    return null
  }
  expect(withAnalytics(NamedButton).displayName).toBe(
    'withAnalytics(NamedButton)'
  )
  expect(withAnalytics(forwardRef(() => null)).displayName).toBe(
    'withAnalytics(Component)'
  )
})

test.each([
  ['Button', Button],
  ['LinkBase', LinkBase],
  ['LinkSolid', LinkSolid],
  ['AsideNavLink', AsideNavLink],
  ['ToolbarNavLink', ToolbarNavLink],
  ['AccountItemLink', AccountItemLink],
  ['AccountItemButton', AccountItemButton],
  ['UpgradeItemLink', UpgradeItemLink]
])('%s tracks its clicks', (_name, Component) => {
  innerProps(Component, EVENT).onClick({})
  expect(trackEvent).toHaveBeenCalledExactlyOnceWith('ui click', {
    name: 'Start for free',
    location: 'Toolbar'
  })
})

test.each([
  ['Button', Button, {}, '</button>'],
  ['AccountItemLink', AccountItemLink, { href: '/dashboard' }, '</a>'],
  ['AccountItemButton', AccountItemButton, { type: 'button' }, '</button>'],
  ['UpgradeItemLink', UpgradeItemLink, { href: '/pricing' }, '</a>']
])(
  '%s keeps the event attributes out of the page',
  (_name, Component, props, tag) => {
    const html = renderMarkup(
      <Component {...EVENT} {...props}>
        Start for free
      </Component>
    )
    expect(html).toContain(`Start for free${tag}`)
    expect(html).not.toContain('data-event')
  }
)
