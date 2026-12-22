import { describe, expect, test, vi } from 'vitest'

import { template } from '../../../src/helpers/template'

describe('template', () => {
  test('fills demo link data into the snippet', () => {
    expect(
      template(
        "url='{{demolinks.microlink.url}}' {{demolinks.microlink.screenshot.url}}"
      )
    ).toMatch(
      /^url='https?:[^']+' https:\/\/cdn\.microlink\.io\/screenshot\/microlink\.png$/
    )
  })

  test.each(['plain text', '{{ other.value }}', ''])(
    '%j has no demo link, so it is left alone',
    value => {
      expect(template(value)).toBe(value)
    }
  )

  test('a snippet that cannot be filled is shown as written', () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    const broken = '{{demolinks.missing.url}}'
    expect(template(broken)).toBe(broken)
    expect(error).toHaveBeenCalled()
    error.mockRestore()
  })
})
