import React from 'react'
import { describe, expect, test, vi } from 'vitest'
import { ApiErrorBody } from '../../../../../src/components/patterns/ApiError/ApiError'
import { ToolError } from '../../../../../src/components/patterns/ApiError/ToolError'
import { renderMarkup } from '../../../../utils/render-markup'

vi.mock('components/hook/use-site-meta', () => ({
  useSiteMetadata: () => ({ canonicalUrl: 'https://microlink.io' })
}))

const noop = () => {}

const render = props =>
  renderMarkup(<ToolError onRetry={noop} source='tool' {...props} />, {
    url: '/tools/website-to-pdf'
  })

describe('ApiErrorBody', () => {
  test('a timeout names the first plan that gets a longer one', () => {
    const markup = renderMarkup(<ApiErrorBody code='ETIMEOUT' />)
    expect(markup).toContain('upgrade to Pro or above')
    expect(markup).toContain('for a longer timeout.')
  })
})

describe('ToolError', () => {
  test('a Pro-fixable error renders the upgrade prompt, not the error', () => {
    const markup = render({ error: { code: 'EPROXYNEEDED' } })
    expect(markup).toContain('This site blocks bots')
    expect(markup).toContain('Get Hobby for')
    expect(markup).toContain('redirect=/plans/create')
    expect(markup).not.toContain('Antibot detected')
    expect(markup).not.toMatch(/>Try again</)
  })

  test('a function without an API key points to a free key, with no retry', () => {
    const markup = render({
      error: { code: 'EFUNCTION', message: 'raw api message' }
    })
    expect(markup).toContain('Functions need an API key')
    expect(markup).toContain('Get a free one')
    expect(markup).toContain(', no credit card asked.')
    expect(markup).toContain(
      'dashboard.microlink.io/signup?from=/tools/website-to-pdf&amp;product=pdf&amp;cta=efunction'
    )
    expect(markup).not.toContain('raw api message')
    expect(markup).not.toContain('Get Hobby for')
    expect(markup).not.toMatch(/>Try again</)
  })

  test.each([
    ['EEVALUATE', 'Evaluate needs an API key', 'Evaluate runs only with'],
    ['ETYPE', 'Type functions need an API key', 'Type functions run only with'],
    ['EDEDUPE', 'Dedupe needs an API key', 'Dedupe runs only with'],
    ['ESCRIPTS', 'Scripts need an API key', 'Scripts run only with'],
    ['EMODULES', 'Modules need an API key', 'Modules run only with'],
    ['ENETWORK', 'Network needs an API key', 'Network runs only with']
  ])('%s points to a free key, with no retry', (code, title, sentence) => {
    const markup = render({ error: { code, message: 'raw api message' } })
    expect(markup).toContain(title)
    expect(markup).toContain(sentence)
    expect(markup).toContain('Get a free one')
    expect(markup).toContain(', no credit card asked.')
    expect(markup).toContain(
      `dashboard.microlink.io/signup?from=/tools/website-to-pdf&amp;product=pdf&amp;cta=${code.toLowerCase()}`
    )
    expect(markup).not.toContain('raw api message')
    expect(markup).not.toContain('Get Hobby for')
    expect(markup).not.toMatch(/>Try again</)
  })

  test('a numeric 429 code is the rate-limit upgrade', () => {
    const markup = render({ error: { code: 429 } })
    expect(markup).toContain('Daily limit reached')
    expect(markup).not.toMatch(/>Try again</)
  })

  test('an HTTP 429 status with no code is the rate-limit upgrade', () => {
    const markup = render({ error: { statusCode: 429 } })
    expect(markup).toContain('Daily limit reached')
    expect(markup).not.toMatch(/>Try again</)
  })

  test('a keyed rate limit stays the error, not the anonymous upgrade', () => {
    const markup = render({ error: { code: 'ERATE', keyed: true } })
    expect(markup).toContain('Rate limit reached')
    expect(markup).toContain('Try again once it resets')
    expect(markup).not.toContain('Daily limit reached')
    expect(markup).not.toContain('Get Hobby for')
  })

  test('a string ERATE status with no code is the rate-limit upgrade', () => {
    const markup = render({ error: { statusCode: 'ERATE' } })
    expect(markup).toContain('Daily limit reached')
    expect(markup).not.toMatch(/>Try again</)
  })

  test('an HTTP 429 status wins over another code', () => {
    const markup = render({
      error: { code: 'EPROXYNEEDED', statusCode: 429 }
    })
    expect(markup).toContain('Daily limit reached')
    expect(markup).not.toContain('This site blocks bots')
  })

  test('an upgrade error ignores the caller fallback and extra actions', () => {
    const markup = render({
      error: { code: 'EPROXYNEEDED' },
      fallback: 'Own fallback',
      children: <a href='https://example.com/report'>Report it</a>
    })
    expect(markup).toContain('This site blocks bots')
    expect(markup).not.toContain('Own fallback')
    expect(markup).not.toContain('Report it')
  })

  test('framed wraps an upgrade prompt', () => {
    const plain = render({ error: { code: 'ERATE' } })
    const framed = render({ error: { code: 'ERATE' }, framed: true })
    expect(framed.length).toBeGreaterThan(plain.length)
    expect(framed).toContain('Daily limit reached')
  })

  test('other errors render title, body and retry', () => {
    const markup = render({ error: { code: 'ETIMEOUT' } })
    expect(markup).toContain('Request timed out')
    expect(markup).toContain('The page took too long to respond.')
    expect(markup).toMatch(/>Try again</)
  })

  test('no retry when the code is not retryable', () => {
    expect(render({ error: { code: 'EUNREACHABLE' } })).not.toMatch(
      />Try again</
    )
  })

  test('no retry without a handler', () => {
    expect(
      render({ error: { code: 'ETIMEOUT' }, onRetry: undefined })
    ).not.toMatch(/>Try again</)
  })

  test('falls back to the caller copy, then the error message', () => {
    expect(
      render({ error: { code: 'EUNKNOWN', message: 'raw' }, fallback: 'Own' })
    ).toContain('Own')
    expect(render({ error: { code: 'EUNKNOWN', message: 'raw' } })).toContain(
      'raw'
    )
  })

  test('renders extra actions next to retry', () => {
    const markup = render({
      error: { code: 'ETIMEOUT' },
      children: <a href='https://example.com/report'>Report it</a>
    })
    expect(markup).toContain('Report it')
  })

  test('framed wraps the content in the bordered card', () => {
    const plain = render({ error: { code: 'ETIMEOUT' } })
    const framed = render({ error: { code: 'ETIMEOUT' }, framed: true })
    expect(framed.length).toBeGreaterThan(plain.length)
    expect(framed).toContain('Request timed out')
  })
})
