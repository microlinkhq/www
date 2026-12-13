export const PRODUCT_SKILLS = [
  'microlink',
  'microlink-api',
  'microlink-mcp',
  'difftool'
]

const UNRANKED = PRODUCT_SKILLS.length

export const productSkillRank = name => {
  const rank = PRODUCT_SKILLS.indexOf(name)
  return rank === -1 ? UNRANKED : rank
}

export const selectProductSkills = skills =>
  PRODUCT_SKILLS.flatMap(
    name => skills.find(skill => skill.name === name) ?? []
  )
