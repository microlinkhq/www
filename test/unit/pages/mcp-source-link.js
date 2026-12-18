import { describe, expect, test } from 'vitest'

const ARCHIVED_MCP_REPOSITORY = /github\.com\/microlinkhq\/mcp(?![\w-])/
const SOURCES = import.meta.glob('../../../src/**/*.{js,md}', {
  eager: true,
  query: '?raw',
  import: 'default'
})

describe('MCP source link', () => {
  test('no page links to the archived microlinkhq/mcp repository', () => {
    const offenders = Object.entries(SOURCES)
      .filter(([, source]) => ARCHIVED_MCP_REPOSITORY.test(source))
      .map(([path]) => path)
    expect(offenders).toEqual([])
  })
})
