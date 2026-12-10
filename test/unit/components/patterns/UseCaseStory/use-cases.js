import { describe, expect, test, vi } from 'vitest'

import {
  DRAFT_USE_CASES,
  USE_CASES
} from '../../../../../src/components/patterns/UseCaseStory/use-cases'

vi.mock(
  '../../../../../src/components/patterns/UseCaseStory/registry/social-media',
  () => ({
    SOCIAL_MEDIA: [
      { slug: 'social-media/published', vertical: 'social-media' },
      { slug: 'social-media/planned', vertical: 'social-media', draft: true }
    ]
  })
)

const slugs = entries => entries.map(({ slug }) => slug)

describe('draft use cases', () => {
  test('keeps a draft out of the published use cases', () => {
    expect(slugs(USE_CASES)).toContain('social-media/published')
    expect(slugs(USE_CASES)).not.toContain('social-media/planned')
  })

  test('lists only drafts as drafts', () => {
    expect(slugs(DRAFT_USE_CASES)).toEqual(['social-media/planned'])
  })
})
