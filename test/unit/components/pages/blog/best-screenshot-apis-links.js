import React from 'react'
import { expect, test } from 'vitest'

import { SpeedTable } from '../../../../../src/components/pages/blog/best-screenshot-apis'
import { renderMarkup } from '../../../../utils/render-markup'

test('a Microlink row links to the screenshot API and a competitor row to its alternative page', () => {
  const markup = renderMarkup(<SpeedTable />)

  expect(markup).toMatch(/href="\/screenshot"[^>]*>Microlink</)
  expect(markup).toContain('href="/alternative/apiflash"')
})
