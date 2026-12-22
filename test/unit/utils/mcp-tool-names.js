import { expect, test } from 'vitest'

import { mcpToolNames, uniqueMatches } from '../../utils/mcp-tool-names'

test('mcpToolNames reads tool definitions, not mentions', () => {
  expect(
    mcpToolNames(
      "name: 'microlink_a', description: 'use microlink_b', includes('microlink_c')"
    )
  ).toEqual(['microlink_a'])
})

test('mcpToolNames reads the tools a README bullet lists', () => {
  expect(
    mcpToolNames(
      [
        "name: 'microlink_a'",
        '- `microlink_c`, `microlink_b`: one tool per site',
        '- `microlink_a` / `microlink_d`: two tools',
        '- Call `microlink_e`: a mention',
        'not a bullet - `microlink_f`: a mention',
        '- `microlink_g` has no colon',
        'on its own line: but a later one has'
      ].join('\n')
    )
  ).toEqual(['microlink_a', 'microlink_b', 'microlink_c', 'microlink_d'])
})

test('uniqueMatches returns each captured name once, sorted', () => {
  expect(uniqueMatches('b a b', /(\w)/g)).toEqual(['a', 'b'])
})
