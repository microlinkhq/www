import { expect, describe, it } from 'vitest'

import { fullTitle } from '../../../src/helpers/full-title.js'

describe('fullTitle', () => {
  it('appends the ` - name` brand suffix', () => {
    expect(fullTitle({ title: 'Pricing', name: 'Microlink' })).toBe(
      'Pricing - Microlink'
    )
  })

  it('omits the suffix when noSuffix is set', () => {
    expect(
      fullTitle({ title: 'Pricing', name: 'Microlink', noSuffix: true })
    ).toBe('Pricing')
  })
})
