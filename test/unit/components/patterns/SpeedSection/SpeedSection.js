import React from 'react'
import { expect, test } from 'vitest'

import SpeedSection from '../../../../../src/components/patterns/SpeedSection'
import { renderMarkup } from '../../../../utils/render-markup'

const result = (name, duration) => ({
  name,
  summary: { avgColdDuration: duration },
  perUrl: [{ url: 'https://example.com', coldDuration: duration }]
})

const BENCHMARK = {
  timestamp: '2026-03',
  testUrls: [{ url: 'https://example.com' }],
  results: {
    microlink: result('Microlink', 1000),
    acme: result('Acme', 2000)
  }
}

test('the Microlink row has a plain dash in the comparison with itself', () => {
  const markup = renderMarkup(<SpeedSection benchmark={BENCHMARK} />)
  const [, table] = markup.split('vs. Microlink')
  const [row] = table.match(/<tr[^>]*><td[^>]*>Microlink<\/td>.*?<\/tr>/)
  expect(row).toMatch(/<td[^>]*>-<\/td><\/tr>$/)
  expect(row).not.toContain('aria-label')
  const [competitor] = table.match(/<tr[^>]*><td[^>]*>Acme<\/td>.*?<\/tr>/)
  expect(competitor).toContain('2.0×')
  expect(competitor).toContain('slower')
})
