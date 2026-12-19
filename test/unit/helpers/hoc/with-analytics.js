import { beforeEach, describe, expect, test, vi } from 'vitest'
import React, { forwardRef } from 'react'
import styled from 'styled-components'

import { withAnalytics } from '../../../../src/helpers/hoc/with-analytics'
import { Button } from '../../../../src/components/elements/Button/Button'
import { LinkBase } from '../../../../src/components/elements/Link/base'
import {
  AccountItemButton,
  AccountItemLink,
  UpgradeItemLink
} from '../../../../src/components/patterns/Toolbar/ToolbarAccountItems'
import { renderMarkup } from '../../../utils/render-markup'

const track = vi.hoisted(() => vi.fn())

vi.mock('@vercel/analytics', () => ({ track }))

const EVENT = {
  'data-event-name': 'Start for free',
  'data-event-location': 'Toolbar'
}

const innerProps = (Component, props) => Component.render(props, null).props

beforeEach(() => track.mockClear())

describe.each([
  ['a plain function', () => null],
  ['a forwardRef component', forwardRef(() => null)],
  ['a styled component', styled.a``]
])('withAnalytics over %s', (_kind, Component) => {
  const Wrapped = withAnalytics(Component)

  test('a click sends the event and still runs the handler', () => {
    const onClick = vi.fn()
    const click = {}
    innerProps(Wrapped, { ...EVENT, onClick }).onClick(click)
    expect(track).toHaveBeenCalledExactlyOnceWith('Start for free', {
      location: 'Toolbar'
    })
    expect(onClick).toHaveBeenCalledExactlyOnceWith(click)
  })

  test('a click without an event name sends nothing', () => {
    const onClick = vi.fn()
    innerProps(Wrapped, { onClick }).onClick({})
    expect(track).not.toHaveBeenCalled()
    expect(onClick).toHaveBeenCalledOnce()
  })
})

test.each([
  ['Button', Button],
  ['LinkBase', LinkBase],
  ['AccountItemLink', AccountItemLink],
  ['AccountItemButton', AccountItemButton],
  ['UpgradeItemLink', UpgradeItemLink]
])('%s tracks its clicks', (_name, Component) => {
  innerProps(Component, EVENT).onClick({})
  expect(track).toHaveBeenCalledOnce()
})

test('a button keeps the event attributes out of the page', () => {
  const html = renderMarkup(<Button {...EVENT}>Start for free</Button>)
  expect(html).toContain('Start for free</button>')
  expect(html).not.toContain('data-event')
})
