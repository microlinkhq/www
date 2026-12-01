import React from 'react'
import { expect, test, vi } from 'vitest'

import { CurrencyProvider } from '../../../../../src/components/hook/use-currency'
import Plans from '../../../../../src/components/patterns/Plans/Plans'
import { headingsOf } from '../../../../utils/headings'
import { renderMarkup } from '../../../../utils/render-markup'

vi.mock('components/hook/use-oss-total-stars', () => ({
  useOssTotalStars: () => 0
}))

const PLAN_NAMES = ['Free', 'Pro', 'Business &amp; Enterprise']

test.each([
  ['under a section title by default', {}, 3],
  ['as page sections when asked to', { nameAs: 'h2' }, 2]
])('plan names are headings %s', (_, props, level) => {
  const markup = renderMarkup(
    <CurrencyProvider>
      <Plans {...props} />
    </CurrencyProvider>,
    { url: '/pricing' }
  )
  expect(headingsOf(markup)).toEqual(PLAN_NAMES.map(text => ({ level, text })))
})
