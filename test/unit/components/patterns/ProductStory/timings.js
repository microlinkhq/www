import React from 'react'
import { expect, test, vi } from 'vitest'

import { ProductTimings } from '../../../../../src/components/patterns/ProductStory/timings'
import { renderMarkup, textOf } from '../../../../utils/render-markup'

const { useHealthcheck } = vi.hoisted(() => ({ useHealthcheck: vi.fn() }))

vi.mock('components/hook/use-healthcheck', () => ({ useHealthcheck }))

test.each([
  ['450ms', '450 ms'],
  ['2.0s', '2.0 secs']
])('renders a healthcheck stat of %s as %s', (pretty, expected) => {
  useHealthcheck.mockReturnValue({ meta: { p95_pretty: pretty } })

  const text = textOf(
    renderMarkup(
      <ProductTimings
        title='Speed'
        stats={[{ healthcheckKey: 'meta', label: 'P95 response' }]}
      />
    )
  )

  expect(text).toContain(`${expected} P95 response`)
})
