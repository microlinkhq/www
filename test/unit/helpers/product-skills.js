import { describe, expect, test } from 'vitest'

import {
  PRODUCT_SKILLS,
  productSkillRank,
  selectProductSkills
} from '../../../src/helpers/product-skills.js'

const skill = name => ({ slug: name, name, description: `${name}.` })

describe('PRODUCT_SKILLS', () => {
  test('leads with the primary microlink skill', () => {
    expect(PRODUCT_SKILLS[0]).toBe('microlink')
  })
})

describe('selectProductSkills', () => {
  test('keeps only product skills, in PRODUCT_SKILLS order', () => {
    const catalog = [
      'use-pnpm',
      ...[...PRODUCT_SKILLS].reverse(),
      'keyvhq'
    ].map(skill)
    expect(selectProductSkills(catalog).map(({ name }) => name)).toEqual(
      PRODUCT_SKILLS
    )
  })

  test('skips product skills absent from the catalog', () => {
    expect(selectProductSkills([skill('difftool'), skill('use-pnpm')])).toEqual(
      [skill('difftool')]
    )
  })

  test('returns nothing for an empty catalog', () => {
    expect(selectProductSkills([])).toEqual([])
  })
})

describe('productSkillRank', () => {
  test('sorts product skills first, in order, ahead of everything else', () => {
    const names = ['use-pnpm', ...[...PRODUCT_SKILLS].reverse(), 'keyvhq']
    const sorted = [...names].sort(
      (left, right) => productSkillRank(left) - productSkillRank(right)
    )
    expect(sorted.slice(0, PRODUCT_SKILLS.length)).toEqual(PRODUCT_SKILLS)
    expect(new Set(sorted.slice(PRODUCT_SKILLS.length))).toEqual(
      new Set(['use-pnpm', 'keyvhq'])
    )
  })
})
