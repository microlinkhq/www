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
  const tabListeners = new Map()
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
    addEventListener: (type, listener) => tabListeners.set(type, listener),
    removeEventListener: (type, listener) => {
      if (tabListeners.get(type) === listener) tabListeners.delete(type)
    }
  }
  const page = await mountInFakeDom(
    <ServerLocation url='/pricing'>
      <SignupLink cta='faq'>Sign up</SignupLink>
    </ServerLocation>,
    { window }
  )
  const emit = (type, event) =>
    React.act(async () => tabListeners.get(type)?.(event))
  return {
    ...page,
    data,
    tabListeners,
    href: () => page.all(node => node.nodeName === 'A')[0].attributes.href,
    changeInAnotherTab: key => emit('storage', { key }),
    restoreFromCache: () => emit('pageshow', { persisted: true })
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

test('a link restored from the back/forward cache drops a declined visit', async () => {
  const page = await mountWithStoredVisit()

  delete page.data[ATTRIBUTION_STORAGE_KEY]
  await page.restoreFromCache()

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

  expect([...page.tabListeners.keys()]).toEqual(['storage', 'pageshow'])

  await page.unmount()

  expect(page.tabListeners.size).toBe(0)
})
