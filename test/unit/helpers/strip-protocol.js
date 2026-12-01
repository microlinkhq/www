import { describe, expect, test } from 'vitest'

import { stripProtocol } from '../../../src/helpers/strip-protocol'

describe('stripProtocol', () => {
  test.each([
    ['http://example.com', 'example.com'],
    ['https://example.com/path', 'example.com/path'],
    ['HTTP://Example.com', 'Example.com'],
    ['HTTPS://Example.com', 'Example.com'],
    ['example.com', 'example.com'],
    ['example.com/https://nested', 'example.com/https://nested']
  ])('%s becomes %s', (input, expected) => {
    expect(stripProtocol(input)).toBe(expected)
  })
})
