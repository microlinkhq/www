import { expect, test } from 'vitest'

import { mcpToolNames, uniqueMatches } from '../../utils/mcp-tool-names'

test('mcpToolNames reads tool definitions, not mentions', () => {
  expect(
    mcpToolNames(
      "name: 'microlink_a', description: 'use microlink_b', includes('microlink_c')"
    )
  ).toEqual(['microlink_a'])
})

test('mcpToolNames adds the tools of the README action rows, once, sorted', () => {
  expect(
    mcpToolNames(
      [
        "name: 'microlink_c'",
        '| `microlink_b` `post` | url | A post |',
        '| `microlink_a` `page` | url | A page |',
        '| `microlink_c` `audit` | url | An audit |',
        '| `microlink_d` | a tool without an action |',
        'see | `microlink_e` `post` | mid line'
      ].join('\n')
    )
  ).toEqual(['microlink_a', 'microlink_b', 'microlink_c'])
})

test('uniqueMatches returns each captured name once, sorted', () => {
  expect(uniqueMatches('b a b', /(\w)/g)).toEqual(['a', 'b'])
})
