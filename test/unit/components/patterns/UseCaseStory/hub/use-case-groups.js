import { describe, expect, test, vi } from 'vitest'

import { toGroups } from '../../../../../../src/components/patterns/UseCaseStory/hub/use-case-groups'
import { USE_CASES } from '../../../../../../src/components/patterns/UseCaseStory/use-cases'

vi.mock('components/patterns/Layout', () => ({ default: () => null }))

describe('toGroups', () => {
  test('opens on an All tab followed by customer stories', () => {
    const [all, stories] = toGroups()
    expect(all.id).toBe('all')
    expect(all.label).toBe('All')
    expect(stories.id).toBe('stories')
  })

  test('the All tab lists every published use case once', () => {
    const [all] = toGroups()
    const slugs = all.entries.map(({ slug }) => slug)
    expect(new Set(slugs).size).toBe(slugs.length)
    expect([...slugs].sort()).toEqual(USE_CASES.map(({ slug }) => slug).sort())
  })
})
