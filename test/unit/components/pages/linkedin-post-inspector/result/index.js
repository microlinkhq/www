import React from 'react'
import { describe, expect, test } from 'vitest'

import { renderMarkup } from '../../../../../utils/render-markup'
import {
  STATUS_ERROR,
  STATUS_WARNING,
  checkTags
} from '../../../../../../src/helpers/linkedin-post-inspector'
import {
  InspectResult,
  summaryOf
} from '../../../../../../src/components/pages/linkedin-post-inspector/result'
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

describe('TagChecks rows', () => {
  test('leaves no empty value line under a missing tag', () => {
    const html = renderMarkup(
      <TagChecks
        checks={checkTags({
          ...STRIPE,
          ogTitle: null,
          ogDescription: null,
          ogUrl: null,
          ogImage: null
        })}
      />
    )
    expect(html).not.toMatch(/<div[^>]*><\/div>/)
  })
})

describe('InspectResult', () => {
  const render = (data, inspectedUrl = 'https://stripe.com/') =>
    renderMarkup(<InspectResult data={data} inspectedUrl={inspectedUrl} />)
  const previewOf = data => render(data).split('Open Graph tags')[0]

  test('asks for no tags when every tag is in place', () => {
    expect(render(STRIPE)).not.toContain('Add these tags to the page head')
  })

  test('offers the missing tags to paste', () => {
    expect(render({ ...STRIPE, ogDescription: null })).toContain(
      'Add these tags to the page head'
    )
  })

  test('previews the og title and og url before the page ones', () => {
    const html = previewOf({
      ...STRIPE,
      title: 'Page title',
      ogTitle: 'Card title',
      url: 'https://page.example/',
      ogUrl: 'https://card.example/'
    })
    expect(html).toContain('Card title')
    expect(html).not.toContain('Page title')
    expect(html).toContain('card.example')
    expect(html).not.toContain('page.example')
  })

  test('falls back to the page title and url without og tags', () => {
    const html = previewOf({
      ...STRIPE,
      title: 'Page title',
      ogTitle: null,
      url: 'https://page.example/',
      ogUrl: null
    })
    expect(html).toContain('Page title')
    expect(html).toContain('page.example')
  })

  test('previews og:image, never another image of the page', () => {
    expect(previewOf(STRIPE)).toContain(STRIPE.ogImage.url)
    const html = previewOf({
      ...STRIPE,
      ogImage: null,
      image: { url: 'https://stripe.com/logo.png', width: 1200 }
    })
    expect(html).not.toContain('https://stripe.com/logo.png')
  })

  test('links to the sharing debugger with the url encoded', () => {
    expect(render(STRIPE, 'https://stripe.com/?a=1&b=2')).toContain(
      'href="/tools/sharing-debugger?url=https%3A%2F%2Fstripe.com%2F%3Fa%3D1%26b%3D2"'
    )
  })
})
