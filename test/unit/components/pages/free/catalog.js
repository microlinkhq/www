import { describe, expect, test } from 'vitest'

import {
  ALL_GROUPS,
  APIS,
  GROUPS,
  groupIdOf,
  groupsFor
} from '../../../../../src/components/pages/free/catalog'
import { PRODUCTS } from '../../../../../src/data/products'
import { needsPaidPlan } from '../../../../../src/helpers/needs-api-key'

describe('free API catalog', () => {
  test('lists every product exactly once', () => {
    expect(APIS.map(({ id }) => id).toSorted()).toEqual(
      Object.keys(PRODUCTS).toSorted()
    )
  })

  test.each(APIS.map(api => [api.id, api]))(
    '%s shows a call, a prompt and its fields',
    (id, { request, code, prompt, fields, tile }) => {
      expect(Boolean(request?.url) !== Boolean(code)).toBe(true)
      expect(prompt).not.toContain('undefined')
      expect(fields.length).toBeGreaterThan(0)
      expect(tile.bg).toBeTruthy()
    }
  )

  test('no example needs a paid plan', () => {
    expect(APIS.filter(({ request }) => needsPaidPlan(request ?? {}))).toEqual(
      []
    )
  })

  test('an unknown group falls back to every API', () => {
    expect(groupIdOf('nope')).toBe(ALL_GROUPS)
    expect(groupIdOf(null)).toBe(ALL_GROUPS)
    expect(groupsFor(ALL_GROUPS)).toEqual(GROUPS)
  })

  test('a known group shows only its APIs', () => {
    expect(groupsFor(groupIdOf('content')).map(({ id }) => id)).toEqual([
      'content'
    ])
  })
})
