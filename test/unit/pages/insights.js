import React from 'react'
import { expect, test, vi } from 'vitest'

import InsightsPage from '../../../src/pages/insights'
import { renderMarkup, textOf } from '../../utils/render-markup'

const { useHealthcheck } = vi.hoisted(() => ({ useHealthcheck: vi.fn() }))

vi.mock('components/hook/use-healthcheck', () => ({ useHealthcheck }))
vi.mock('components/patterns/Layout', () => ({
  default: ({ children }) => children
}))
vi.mock('components/patterns/CallToAction', () => ({
  CallToAction: () => null
}))
vi.mock('components/patterns/Features/Features', () => ({
  default: () => null
}))
vi.mock('components/patterns/Faq/Faq', () => ({ default: () => null }))

test.each([
  ['450ms', '450 ms'],
  ['5.50s', '5.50 secs']
])('shows a p95 of %s as %s', (p95, expected) => {
  useHealthcheck.mockReturnValue({
    insights: { p95_pretty: p95, avg_pretty: '5.10s' }
  })

  const text = textOf(renderMarkup(<InsightsPage />, { url: '/insights' }))

  expect(text).toContain(`${expected} P95 response time`)
})
