import React from 'react'
import { expect, test, vi } from 'vitest'

import { LiveTimings } from '../../../../../src/components/patterns/Timings/LiveTimings'
import { renderMarkup, textOf } from '../../../../utils/render-markup'

const { useHealthcheck } = vi.hoisted(() => ({ useHealthcheck: vi.fn() }))

vi.mock('components/hook/use-healthcheck', () => ({ useHealthcheck }))
vi.mock('components/patterns/LiveTiming/LiveTiming', () => ({
  LiveTiming: () => null
}))

test.each([
  ['0ms', '0 ms'],
  ['450ms', '450 ms'],
  ['999ms', '999 ms'],
  ['1s', '1 secs'],
  ['2.0s', '2.0 secs']
])('renders the P95 label for %s as %s', (pretty, expected) => {
  useHealthcheck.mockReturnValue({ meta: { p95_pretty: pretty } })

  const text = textOf(renderMarkup(<LiveTimings outcome='Get the Markdown' />))

  expect(text).toContain(`${expected} P95 cold response`)
  expect(text).toContain('99.9 % SLA on paid plans')
})
