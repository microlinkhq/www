import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, test } from 'vitest'

import {
  SKILL_CATEGORIES,
  SKILL_CATEGORY,
  UNCATEGORIZED_CATEGORY
} from '../../src/components/pages/skills/taxonomy.js'
import { generatedList } from '../utils/generated-list'

const SKILLS_PATH = path.join(process.cwd(), 'data/skills.json')
const hasSkillsData = fs.existsSync(SKILLS_PATH)

const categoryIds = SKILL_CATEGORIES.map(category => category.id)
const SKILLS_SNAPSHOT = 'test/utils/fixtures/skill-slugs.json'
const {
  names: slugs,
  source,
  dropped
} = generatedList({
  data: 'data/skills.json',
  key: 'slug',
  snapshot: SKILLS_SNAPSHOT
})

describe('skills taxonomy is explicit', () => {
  test('every skill is assigned a category', () => {
    const unassigned = slugs.filter(slug => !SKILL_CATEGORY[slug])

    expect(
      unassigned,
      unassigned.length
        ? `\n\nThese skills would silently fall into "${
          UNCATEGORIZED_CATEGORY.title
        }":\n  ${unassigned.join(
          '\n  '
        )}\n\nAdd each one to SKILL_CATEGORY in src/components/pages/skills/taxonomy.js.\n`
        : undefined
    ).toEqual([])
  })

  test('no assignment refers to a skill that no longer exists', () => {
    const stale = Object.keys(SKILL_CATEGORY).filter(
      slug => !slugs.includes(slug)
    )

    expect(stale, `not listed in ${source}`).toEqual([])
  })

  test.skipIf(!dropped)(
    'the committed skill list names only downloaded skills',
    () => {
      expect(dropped, `remove these from ${SKILLS_SNAPSHOT}`).toEqual([])
    }
  )

  test('every assignment points at a real category', () => {
    const unknown = Object.entries(SKILL_CATEGORY)
      .filter(([, id]) => !categoryIds.includes(id))
      .map(([slug, id]) => `${slug} -> ${id}`)

    expect(unknown).toEqual([])
  })

  test('every category holds at least one skill', () => {
    const assigned = new Set(Object.values(SKILL_CATEGORY))
    const empty = categoryIds.filter(id => !assigned.has(id))

    expect(empty).toEqual([])
  })

  test('category ids and accents are unique', () => {
    expect(new Set(categoryIds).size).toBe(categoryIds.length)
    expect(categoryIds).not.toContain(UNCATEGORIZED_CATEGORY.id)
  })

  test('skills are filed by purpose, not by keyword collision', () => {
    expect(SKILL_CATEGORY.microlink).toBe('consuming')
    expect(SKILL_CATEGORY['microlink-mcp']).toBe('consuming')
    expect(SKILL_CATEGORY['microlink-api']).toBe('consuming')
    expect(SKILL_CATEGORY['unavatar-api']).toBe('consuming')
    expect(SKILL_CATEGORY.optimo).toBe('automation')
    expect(SKILL_CATEGORY.metascraper).toBe('automation')
    expect(SKILL_CATEGORY['use-pnpm']).toBe('infrastructure')
  })
})

describe('skills directory order', () => {
  test.skipIf(!hasSkillsData)(
    'lists product skills first, primary first',
    async () => {
      const { enrichedSkills } = await import('../../src/helpers/skills.js')
      const { PRODUCT_SKILLS } = await import(
        '../../src/helpers/product-skills.js'
      )
      const names = enrichedSkills.map(skill => skill.name)
      expect(names.slice(0, PRODUCT_SKILLS.length)).toEqual(PRODUCT_SKILLS)
      const rest = names.slice(PRODUCT_SKILLS.length)
      expect(rest).toEqual([...rest].sort((a, b) => a.localeCompare(b)))
    }
  )

  test('every product skill exists in the catalog', async () => {
    const { PRODUCT_SKILLS } = await import(
      '../../src/helpers/product-skills.js'
    )
    expect(
      PRODUCT_SKILLS.filter(name => !slugs.includes(name)),
      `not listed in ${source}`
    ).toEqual([])
  })
})
