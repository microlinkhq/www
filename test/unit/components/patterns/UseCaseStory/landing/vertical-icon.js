import { describe, expect, test } from 'vitest'

import { VERTICAL_ICONS } from '../../../../../../src/components/patterns/UseCaseStory/landing/vertical-icon'
import { VERTICALS } from '../../../../../../src/components/patterns/UseCaseStory/use-cases'

describe('VERTICAL_ICONS', () => {
  test('draws the icon every vertical names, never the fallback', () => {
    const missing = VERTICALS.filter(({ icon }) => !VERTICAL_ICONS[icon]).map(
      ({ slug, icon }) => `${slug}: ${icon}`
    )
    expect(missing).toEqual([])
  })
})
