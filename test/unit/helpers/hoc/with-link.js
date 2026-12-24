import React, { act } from 'react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'

import { withLink } from '../../../../src/helpers/hoc/with-link'
import { mountInFakeDom } from '../../../utils/fake-dom'

vi.mock('gatsby', () => ({
  Link: ({ to, getProps, children }) => (
    <a href={to} {...getProps({ isPartiallyCurrent: true, isCurrent: false })}>
      {children}
    </a>
  )
}))

const NavLink = withLink('li')
const section = { id: 'pricing' }

let observers

class FakeIntersectionObserver {
  constructor (onChange) {
    this.onChange = onChange
    observers.push(this)
  }

  observe (node) {
    this.node = node
  }

  disconnect () {
    this.node = undefined
  }
}

const watched = () => observers.map(({ node }) => node).filter(Boolean)

const pricingLink = actively => (
  <NavLink href='/#pricing' actively={actively}>
    Pricing
  </NavLink>
)

const mountLink = () =>
  mountInFakeDom(pricingLink('observer'), {
    window: { IntersectionObserver: FakeIntersectionObserver },
    enhance: ({ ownerDocument }) => {
      ownerDocument.querySelector = selector =>
        selector === '#pricing' ? section : null
    }
  })

beforeEach(() => {
  observers = []
  vi.stubGlobal('IntersectionObserver', FakeIntersectionObserver)
})

afterEach(() => {
  vi.unstubAllGlobals()
})

test('a link stops watching its section once it leaves the page', async () => {
  const link = await mountLink()
  expect(watched()).toEqual([section])
  await act(async () => link.unmount())
  expect(watched()).toEqual([])
})

test('a link that stops watching no longer counts as in view', async () => {
  const link = await mountLink()
  const className = () =>
    link.all(node => node.nodeName === 'A')[0].attributes.class

  await act(async () => observers[0].onChange([{ isIntersecting: true }]))
  expect(className()).toBe('active')

  await link.rerender(pricingLink())
  expect(className()).toBeUndefined()
  await link.unmount()
})
