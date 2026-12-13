import { expect, test } from 'vitest'

import { mcpToolNames, uniqueMatches } from '../../utils/mcp-tool-names'

test('mcpToolNames reads tool definitions, not mentions', () => {
  expect(
    mcpToolNames(
      "name: 'microlink_a', description: 'use microlink_b', includes('microlink_c')"
    )
  ).toEqual(['microlink_a'])
})

test('uniqueMatches returns each captured name once, sorted', () => {
  expect(uniqueMatches('b a b', /(\w)/g)).toEqual(['a', 'b'])
})
