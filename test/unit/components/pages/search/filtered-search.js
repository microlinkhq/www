import { expect, test } from 'vitest'

import {
  FILTERED_SEARCH,
  FILTERED_SEARCH_CODE
} from '../../../../../src/components/pages/search/filtered-search'

const { query, filters, results } = FILTERED_SEARCH

test('the example shows the two results its title names', () => {
  expect(results).toHaveLength(2)
})

test.each(results)('$url is inside the dates and sites asked for', result => {
  const day = result.date.slice(0, 10)
  expect(day >= filters.from).toBe(true)
  expect(day <= filters.to).toBe(true)
  expect(filters.include).toContain(new URL(result.url).hostname)
})

test('the code sends the search that returned the results', async () => {
  const body = FILTERED_SEARCH_CODE.slice(
    FILTERED_SEARCH_CODE.indexOf('const page')
  )
  const calls = []
  const microlink = {
    search: async (...args) => {
      calls.push(args)
      return { results }
    }
  }
  const AsyncFunction = (async () => {}).constructor
  await new AsyncFunction('microlink', 'console', body)(microlink, {
    log: () => {}
  })
  expect(calls).toEqual([[query, filters]])
})
