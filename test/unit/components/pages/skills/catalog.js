import { expect, test, vi } from 'vitest'

import { getSkillIcon } from '../../../../../src/components/pages/skills/catalog'
import slugs from '../../../../utils/fixtures/skill-slugs.json'

vi.mock('helpers/skills', () => ({ enrichedSkills: [] }))

test.each(slugs)('%s has its own icon', slug => {
  expect(getSkillIcon(slug)).toBeDefined()
})
