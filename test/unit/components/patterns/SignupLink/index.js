import { ServerLocation } from '@gatsbyjs/reach-router'
import React from 'react'
import { afterEach, expect, test, vi } from 'vitest'

import { SignupLink } from '../../../../../src/components/patterns/SignupLink'
import {
  ATTRIBUTION_STORAGE_KEY,
  clearAttribution,
  recordAttribution
} from '../../../../../src/helpers/attribution'
import { mountInFakeDom } from '../../../../utils/fake-dom'

const STORED_VALUES = /news\.example\.com|spring|markdown/

const storedVisit = () =>
  JSON.stringify({
    landing: '/markdown',
    referrer_host: 'news.example.com',
    utm_campaign: 'spring',
    first_seen_at: new Date().toISOString()
  })

const mountSignupLink = async (data = {}) => {
  const tabListeners = new Set()
  const whenStorage = change => (type, listener) => {
    if (type === 'storage') change(listener)
  }
  const window = {
    location: { pathname: '/markdown', search: '' },
    localStorage: {
      getItem: key => data[key] ?? null,
      setItem: (key, value) => {
        data[key] = value
      },
      removeItem: key => {
        delete data[key]
      }
    },
    addEventListener: whenStorage(listener => tabListeners.add(listener)),
    removeEventListener: whenStorage(listener => tabListeners.delete(listener))
  }
  const page = await mountInFakeDom(
    <ServerLocation url='/pricing'>
      <SignupLink cta='faq'>Sign up</SignupLink>
    </ServerLocation>,
    { window }
  )
  return {
    ...page,
    data,
    tabListeners,
    href: () => page.all(node => node.nodeName === 'A')[0].attributes.href,
    changeInAnotherTab: key =>
      React.act(async () => tabListeners.forEach(listener => listener({ key })))
  }
}

const mountWithStoredVisit = () =>
  mountSignupLink({ [ATTRIBUTION_STORAGE_KEY]: storedVisit() })

afterEach(() => vi.unstubAllGlobals())

test('a link already on screen drops the stored visit once it is cleared', async () => {
  const page = await mountWithStoredVisit()

  expect(page.href()).toMatch(STORED_VALUES)

  await React.act(async () => clearAttribution())

  expect(page.href()).not.toMatch(STORED_VALUES)
  expect(page.href()).toContain('https://dashboard.microlink.io/signup')
  await page.unmount()
})

test('a link already on screen drops the visit another tab cleared', async () => {
  const page = await mountWithStoredVisit()

  delete page.data[ATTRIBUTION_STORAGE_KEY]
  await page.changeInAnotherTab(ATTRIBUTION_STORAGE_KEY)

  expect(page.href()).not.toMatch(STORED_VALUES)
  await page.unmount()
})

test('a link already on screen picks up a visit recorded after it', async () => {
  const page = await mountSignupLink()

  expect(page.href()).not.toContain('from=/markdown')

  await React.act(async () => recordAttribution())

  expect(page.href()).toContain('from=/markdown')
  await page.unmount()
})

test('a link taken off screen stops listening for changes', async () => {
  const page = await mountSignupLink()

  expect(page.tabListeners.size).toBe(1)

  await page.unmount()

  expect(page.tabListeners.size).toBe(0)
})
