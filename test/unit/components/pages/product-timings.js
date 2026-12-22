import React from 'react'
import { describe, expect, test, vi } from 'vitest'

import { renderMarkup, textOf } from '../../../utils/render-markup'

vi.mock('components/hook/use-healthcheck', () => ({
  useHealthcheck: () => ({
    meta: { p95_pretty: '1.1s' },
    screenshot: { p95_pretty: '2.2s' },
    pdf: { p95_pretty: '3.3s' }
  })
}))

const PAGES = [
  ['screenshot', 'Get a web snapshot back', '2.2'],
  ['markdown', 'Get clean Markdown back', '1.1'],
  ['metadata', 'Get the metadata back', '1.1'],
  ['pdf', 'Get a PDF back', '3.3']
]

describe('product timings band', () => {
  test.each(PAGES)(
    '/%s shows the P95 of its own product',
    async (page, outcome, p95) => {
      const { Timings } = await import(
        `../../../../src/components/pages/${page}/timings.js`
      )
      const html = renderMarkup(<Timings timingHistory={[]} />)

      expect(html).toContain('id="timings"')
      expect(textOf(html).trim()).toBe(
        `Send the URL ${outcome} ${p95} secs P95 cold response — loading… 99.9 % SLA on paid plans`
      )
    }
  )
})
