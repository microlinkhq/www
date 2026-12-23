import { describe, expect, test, vi } from 'vitest'

import { useQueryState } from '../../../../src/components/hook/use-query-state'

vi.mock('@kikobeats/use-query-state/gatsby', () => ({
  default: query => [query, 'setQuery']
}))

describe('useQueryState', () => {
  test.each([{ url: 'stripe.com', theme: 'dark' }, { theme: 'dark' }])(
    'hands %j over as is',
    query => {
      expect(useQueryState(query)).toEqual([query, 'setQuery'])
    }
  )

  test.each([
    ['a list', ['a.com', 'b.com']],
    ['an object', { a: 'stripe.com' }]
  ])('drops a url that is %s and keeps the rest', (_, url) => {
    const [query] = useQueryState({ url, theme: 'dark' })
    expect(query).toStrictEqual({ theme: 'dark' })
  })
})
