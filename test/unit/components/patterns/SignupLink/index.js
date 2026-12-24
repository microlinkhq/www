import { ServerLocation } from '@gatsbyjs/reach-router'
import React from 'react'
import { afterEach, expect, test, vi } from 'vitest'

import { SignupLink } from '../../../../../src/components/patterns/SignupLink'
import {
  ATTRIBUTION_STORAGE_KEY,
  clearAttribution
} from '../../../../../src/helpers/attribution'
import { mountInFakeDom } from '../../../../utils/fake-dom'

const visitWithStoredAttribution = () => {
  const data = {
    [ATTRIBUTION_STORAGE_KEY]: JSON.stringify({
      landing: '/markdown',
      referrer_host: 'news.example.com',
      utm_campaign: 'spring',
      first_seen_at: new Date().toISOString()
    })
  }
  return {
    location: { search: '' },
    localStorage: {
      getItem: key => data[key] ?? null,
      removeItem: key => delete data[key]
    }
  }
}

afterEach(() => vi.unstubAllGlobals())

test('a link already on screen drops the stored visit once it is cleared', async () => {
  const page = await mountInFakeDom(
    <ServerLocation url='/pricing'>
      <SignupLink cta='faq'>Sign up</SignupLink>
    </ServerLocation>,
    { window: visitWithStoredAttribution() }
  )
  const href = () => page.all(node => node.nodeName === 'A')[0].attributes.href
  const storedValues = /news\.example\.com|spring|markdown/

  expect(href()).toMatch(storedValues)

  await React.act(async () => clearAttribution())

  expect(href()).not.toMatch(storedValues)
  expect(href()).toContain('https://dashboard.microlink.io/signup')
  await page.unmount()
})
