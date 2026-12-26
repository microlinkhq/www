import React from 'react'
import { expect, test, vi } from 'vitest'

import { TestedRequests } from '../../../../../src/components/pages/firecrawl/tested'
import { TESTED_REQUESTS } from '../../../../../src/components/pages/firecrawl/tested-requests'
import FirecrawlPage from '../../../../../src/pages/alternative/firecrawl'
import { renderMarkup } from '../../../../utils/render-markup'

vi.mock('components/patterns/Layout', () => ({
  default: ({ children }) => children
}))

const textOf = html => html.replace(/<[^>]+>/g, '')

test('shows the day the requests ran, whatever the reader’s timezone', () => {
  expect(renderMarkup(<TestedRequests />)).toContain(
    '<time dateTime="2026-12-26">December 26, 2026</time>'
  )
})

test('shows each request with its page and what came back', () => {
  const text = textOf(renderMarkup(<TestedRequests />))
  TESTED_REQUESTS.forEach(({ title, request }) => {
    expect(text).toContain(title)
    expect(text).toContain(request.url)
  })
  expect(text).toContain('+16172531000')
  expect(text).toContain('Albert Einstein')
})

test('asks to sign in only where the request needs an API key', () => {
  TESTED_REQUESTS.forEach(({ id, description, request }) => {
    expect(description.includes('sign in'), id).toBe('apiKey' in request)
  })
})

test('is part of the Firecrawl page', () => {
  expect(renderMarkup(<FirecrawlPage />)).toContain('id="tested"')
})
