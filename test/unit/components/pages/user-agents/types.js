import { describe, expect, test } from 'vitest'

import {
  USER_AGENT_TYPES,
  userAgentTypeOf
} from '../../../../../src/components/pages/user-agents/types'

describe('userAgentTypeOf', () => {
  test.each(USER_AGENT_TYPES.map(({ value }) => value))(
    'keeps the listed type %s',
    type => {
      expect(userAgentTypeOf(type)).toBe(type)
    }
  )

  test.each([
    ['missing', undefined],
    ['unknown', 'bot'],
    ['a non-list key of the JSON', 'updatedAt'],
    ['an inherited key', 'constructor'],
    ['repeated in the query', ['ai', 'crawler']]
  ])('falls back to user when the type is %s', (_, type) => {
    expect(userAgentTypeOf(type)).toBe('user')
  })
})
