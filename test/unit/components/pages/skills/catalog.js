import { expect, test, vi } from 'vitest'

import { getSkillIcon } from '../../../../../src/components/pages/skills/catalog'
import { SKILL_CATEGORY } from '../../../../../src/components/pages/skills/taxonomy'

vi.mock('helpers/skills', () => ({ enrichedSkills: [] }))

test.each(Object.keys(SKILL_CATEGORY))('%s has its own icon', slug => {
  expect(getSkillIcon(slug)).toBeDefined()
})
