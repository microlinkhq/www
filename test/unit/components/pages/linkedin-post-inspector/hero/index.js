import React from 'react'
import { beforeEach, describe, expect, test, vi } from 'vitest'

import { renderMarkup } from '../../../../../utils/render-markup'
import { Hero } from '../../../../../../src/components/pages/linkedin-post-inspector/hero'
import { InspectPlaceholder } from '../../../../../../src/components/pages/linkedin-post-inspector/result'

vi.mock(
  '../../../../../../src/components/pages/linkedin-post-inspector/hero/use-linkedin-inspector-state',
  () => ({ useLinkedInInspectorState: () => globalThis.__heroState })
)

const IDLE = {
  inputUrl: '',
  inputError: '',
  currentUrl: '',
  result: null,
  error: null,
  isLoading: false,
  handleSubmit () {},
  handleChange () {},
  handleKeyDown () {},
  handleBlur () {},
  handleExample () {},
  retry () {}
}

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

const statusOf = html => html.match(/role="status"[^>]*>([\s\S]*?)<\/div>/)[1]

const render = state => {
  globalThis.__heroState = { ...IDLE, ...state }
  return renderMarkup(<Hero />)
}

describe('LinkedIn post inspector Hero', () => {
  beforeEach(() => {
    delete globalThis.__heroState
  })

  test('shows no error, status, placeholder or result while idle', () => {
    const html = render({})
    expect(html).not.toContain('inspect-url-error')
    expect(html).not.toContain('role="alert"')
    expect(statusOf(html)).toBe('')
    expect(html).not.toContain(renderMarkup(<InspectPlaceholder />))
    expect(html).not.toContain('Preview on LinkedIn')
  })

  test('ties an input error to the field', () => {
    const html = render({ inputError: 'Enter a valid URL.' })
    expect(html).toContain('aria-describedby="inspect-url-error"')
    expect(html).toMatch(
      /id="inspect-url-error" role="alert"[^>]*>Enter a valid URL\.</
    )
  })

  test('announces the read and holds its place while loading', () => {
    const html = render({ isLoading: true })
    expect(statusOf(html)).toBe('Reading the tags…')
    expect(html).toContain(renderMarkup(<InspectPlaceholder />))
  })

  test('announces and shows the inspection', () => {
    const html = render({ result: STRIPE, currentUrl: 'stripe.com' })
    expect(statusOf(html)).toBe('Inspection ready.')
    expect(html).toContain('Preview on LinkedIn')
    expect(html).toContain('All four og tags are in place.')
  })

  test('shows a read failure with its message', () => {
    const html = render({
      error: { code: 'EFAILED', message: 'The page did not answer.' }
    })
    expect(html).toContain('The page did not answer.')
  })
})
