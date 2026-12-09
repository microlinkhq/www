import React from 'react'
import { describe, expect, test } from 'vitest'

import { renderMarkup } from '../../../../../utils/render-markup'
import {
  STATUS_ERROR,
  STATUS_WARNING,
  checkTags
} from '../../../../../../src/helpers/linkedin-post-inspector'
import { summaryOf } from '../../../../../../src/components/pages/linkedin-post-inspector/result'
import { TagChecks } from '../../../../../../src/components/pages/linkedin-post-inspector/result/checks'

const STRIPE = {
  title: 'Stripe',
  url: 'https://stripe.com/',
  ogTitle: 'Stripe',
  ogDescription: 'Payments',
  ogUrl: 'https://stripe.com/',
  ogImage: {
    url: 'https://b.stripecdn.com/og.png',
    width: 2048,
    height: 1024,
    size: 320512,
    size_pretty: '313 kB'
  }
}

const badge = (html, label) => expect(html).toContain(`>${label}<`)

describe('summaryOf', () => {
  test('names a clean page, one tag, and several tags', () => {
    expect(summaryOf(checkTags(STRIPE))).toBe('All four og tags are in place.')
    expect(
      summaryOf(
        checkTags({
          ...STRIPE,
          ogImage: { ...STRIPE.ogImage, width: 300, height: 300 }
        })
      )
    ).toBe('1 tag needs work.')
    expect(
      summaryOf(
        checkTags({
          ...STRIPE,
          ogTitle: null,
          ogDescription: null,
          ogUrl: null,
          ogImage: null
        })
      )
    ).toBe('4 tags need work.')
  })
})

describe('TagChecks', () => {
  test('marks a present tag, a warning, a missing tag, and an unreadable image', () => {
    badge(renderMarkup(<TagChecks checks={checkTags(STRIPE)} />), 'OK')

    const small = checkTags({
      ...STRIPE,
      ogImage: { ...STRIPE.ogImage, width: 300, height: 300 }
    })
    expect(small.find(({ tag }) => tag === 'og:image').status).toBe(
      STATUS_WARNING
    )
    badge(renderMarkup(<TagChecks checks={small} />), 'Review')

    const missing = checkTags({ ...STRIPE, ogTitle: null })
    expect(missing.find(({ tag }) => tag === 'og:title').status).toBe(
      STATUS_ERROR
    )
    badge(renderMarkup(<TagChecks checks={missing} />), 'Missing')

    const unreadable = checkTags({
      ...STRIPE,
      ogImage: null,
      ogImageContent: 'https://stripe.com/deleted.png'
    })
    const image = unreadable.find(({ tag }) => tag === 'og:image')
    expect(image.status).toBe(STATUS_ERROR)
    expect(image.value).toBe('https://stripe.com/deleted.png')
    badge(renderMarkup(<TagChecks checks={unreadable} />), 'Fix')
  })
})
