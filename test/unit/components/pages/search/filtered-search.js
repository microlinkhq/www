import { expect, test } from 'vitest'

import { FILTERED_SEARCH } from '../../../../../src/components/pages/search/filtered-search'

const { searchParams } = new URL(FILTERED_SEARCH.request.url)
const { results } = FILTERED_SEARCH.response

test('the example shows results', () => {
  expect(results.length).toBeGreaterThan(0)
})

test.each(results)('$url is inside the dates and sites asked for', result => {
  const day = result.date.slice(0, 10)
  expect(day >= searchParams.get('from')).toBe(true)
  expect(day <= searchParams.get('to')).toBe(true)
  expect(searchParams.getAll('include')).toContain(new URL(result.url).hostname)
})
