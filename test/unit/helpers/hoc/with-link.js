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

const mountLink = () =>
  mountInFakeDom(
    <NavLink href='/#pricing' actively='observer'>
      Pricing
    </NavLink>,
    {
      window: { IntersectionObserver: FakeIntersectionObserver },
      enhance: () => {
        globalThis.document.querySelector = selector =>
          selector === '#pricing' ? section : null
      }
    }
  )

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
