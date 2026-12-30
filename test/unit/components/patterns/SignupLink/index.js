import { ServerLocation } from '@gatsbyjs/reach-router'
import React from 'react'
import { afterEach, expect, test, vi } from 'vitest'

import CookieConsent from '../../../../../src/components/patterns/CookieConsent/CookieConsent'
import {
  DashboardLink,
  SignupLink
} from '../../../../../src/components/patterns/SignupLink'
import {
  AD_CLICK_STORAGE_KEY,
  ATTRIBUTION_STORAGE_KEY,
  clearAttribution,
  recordAttribution
} from '../../../../../src/helpers/attribution'
import {
  CONSENT_STORAGE_KEY,
  updateConsent
} from '../../../../../src/helpers/gtag'
import { mountInFakeDom } from '../../../../utils/fake-dom'

const STORED_VALUES = /news\.example\.com|spring|markdown/

const storedVisit = () =>
  JSON.stringify({
    landing: '/markdown',
    referrer_host: 'news.example.com',
    utm_campaign: 'spring',
    first_seen_at: new Date().toISOString()
  })

const mountSignupLink = async (data = {}, { search = '', link } = {}) => {
  const tabListeners = new Map()
  const window = {
    location: { pathname: '/markdown', search },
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
      {link ?? <SignupLink cta='faq'>Sign up</SignupLink>}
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

const AD_LANDING = '?gclid=TeSter-123&gad_campaignid=246'
const VISIT_PARAMS = ['vid', 'gclid', 'ad_campaign', 'ad_landing', 'ad_at']

const visitParams = page => {
  const { searchParams } = new URL(page.href())
  return VISIT_PARAMS.filter(key => searchParams.has(key))
}

test.each([
  ['sign-up', <SignupLink key='signup' cta='faq' />],
  ['login', <DashboardLink key='login' cta='faq' component='a' />]
])('a %s link carries the ad click of the visit', async (_, link) => {
  const page = await mountSignupLink({}, { search: AD_LANDING, link })

  await React.act(async () => recordAttribution())

  expect(visitParams(page)).toEqual(VISIT_PARAMS)
  expect(new URL(page.href()).searchParams.get('gclid')).toBe('TeSter-123')
  expect(new URL(page.href()).searchParams.get('ad_landing')).toBe('/markdown')
  await page.unmount()
})

test('a link already on screen drops the ad click another tab cleared', async () => {
  const page = await mountSignupLink({
    [AD_CLICK_STORAGE_KEY]: JSON.stringify({
      gclid: 'a',
      ad_at: new Date().toISOString()
    })
  })
  expect(page.href()).toContain('gclid=a')

  delete page.data[AD_CLICK_STORAGE_KEY]
  await page.changeInAnotherTab(AD_CLICK_STORAGE_KEY)

  expect(page.href()).not.toContain('gclid')
  await page.unmount()
})

test('a link already on screen drops the ad click when another tab declines', async () => {
  const page = await mountSignupLink({
    [AD_CLICK_STORAGE_KEY]: JSON.stringify({
      gclid: 'a',
      ad_at: new Date().toISOString()
    })
  })
  expect(page.href()).toContain('gclid=a')

  page.data[CONSENT_STORAGE_KEY] = 'denied'
  await page.changeInAnotherTab(CONSENT_STORAGE_KEY)

  expect(page.href()).not.toContain('gclid')
  await page.unmount()
})

test('accepting cookies on an older landing keeps the newer ad click', async () => {
  const page = await mountSignupLink(
    {
      [AD_CLICK_STORAGE_KEY]: JSON.stringify({
        gclid: 'newer',
        ad_at: new Date().toISOString()
      })
    },
    { search: AD_LANDING, link: linkWithConsent }
  )

  await chooseCookies(page, 'Accept')

  expect(signupHref(page)).toContain('gclid=newer')
  await page.unmount()
})

const chooseCookies = async (page, label) => {
  await page.click(page.byLabel('Cookie preferences'))
  const [button] = page.all(
    node => node.nodeName === 'BUTTON' && node.textContent.includes(label)
  )
  await page.click(button)
}

const signupHref = page =>
  page.all(node => node.attributes.href?.includes('/signup'))[0].attributes.href

const linkWithConsent = (
  <>
    <SignupLink cta='faq'>Sign up</SignupLink>
    <CookieConsent />
  </>
)

test('declining cookies strips the visit from the links on screen', async () => {
  const page = await mountSignupLink(
    {},
    { search: AD_LANDING, link: linkWithConsent }
  )
  await React.act(async () => recordAttribution())
  expect(signupHref(page)).toContain('gclid=TeSter-123')

  await chooseCookies(page, 'Decline')

  expect(signupHref(page)).toBe(
    'https://dashboard.microlink.io/signup?from=/pricing&cta=faq&signup_page=/pricing'
  )
  expect(page.data).toEqual({ [CONSENT_STORAGE_KEY]: 'denied' })
  await page.unmount()
})

test('declining works on this page when storage refuses every change', async () => {
  const refuse = () => {
    throw new Error('QuotaExceededError')
  }
  const adClick = JSON.stringify({
    gclid: 'a',
    ad_at: new Date().toISOString()
  })
  const localStorage = {
    getItem: key => (key === AD_CLICK_STORAGE_KEY ? adClick : null),
    setItem: refuse,
    removeItem: refuse
  }
  const page = await mountInFakeDom(linkWithConsent, {
    window: { location: { pathname: '/pricing', search: '' }, localStorage }
  })
  expect(signupHref(page)).toContain('gclid=a')

  await chooseCookies(page, 'Decline')

  expect(signupHref(page)).not.toContain('gclid')
  localStorage.setItem = () => {}
  updateConsent('granted')
  await page.unmount()
})

test('accepting cookies records the visit into the links on screen', async () => {
  const page = await mountSignupLink(
    {},
    { search: AD_LANDING, link: linkWithConsent }
  )
  expect(signupHref(page)).not.toContain('gclid')

  await chooseCookies(page, 'Accept')

  expect(visitParams({ href: () => signupHref(page) })).toEqual(VISIT_PARAMS)
  await page.unmount()
})

test('a link still works when storage throws', async () => {
  const refuse = () => {
    throw new Error('SecurityError')
  }
  const page = await mountInFakeDom(
    <SignupLink cta='faq'>Sign up</SignupLink>,
    {
      window: {
        location: { pathname: '/markdown', search: AD_LANDING },
        localStorage: { getItem: refuse, setItem: refuse, removeItem: refuse }
      }
    }
  )
  await React.act(async () => recordAttribution())

  expect(page.all(node => node.nodeName === 'A')[0].attributes.href).toBe(
    'https://dashboard.microlink.io/signup?from=/&cta=faq&signup_page=/'
  )
  await page.unmount()
})
