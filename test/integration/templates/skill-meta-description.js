import { readFileSync } from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'
import { describe, expect, test } from 'vitest'

const require = createRequire(import.meta.url)
const gatsbyNode = require(path.join(process.cwd(), 'gatsby-node'))

const template = readFileSync(
  path.join(process.cwd(), 'src/templates/skill.js'),
  'utf8'
)

const typeDefinitions = () => {
  const definitions = []
  gatsbyNode.createSchemaCustomization({
    actions: { createTypes: value => definitions.push(value) }
  })
  return definitions.join('\n')
}

const pageQuery = async () => {
  const queries = []
  await gatsbyNode.createPages({
    graphql: async query => {
      queries.push(query)
      return { data: { allMdx: { edges: [] } } }
    },
    actions: { createPage: () => {} }
  })
  return queries.join('\n')
}

describe('skill page meta description', () => {
  test('declares the skill summary on the page frontmatter', () => {
    const [frontmatterType] = typeDefinitions().match(
      /type MdxFrontmatter \{[^}]*\}/
    )
    expect(frontmatterType).toMatch(/\bmetaDescription: String\b/)
  })

  test('passes the skill summary to the page context', async () => {
    const [frontmatterFields] = (await pageQuery()).match(
      /frontmatter \{[^}]*\}/
    )
    expect(frontmatterFields).toMatch(/\bmetaDescription\b/)
  })

  test('describes the page with the skill summary', () => {
    expect(template).toMatch(
      /getSkillPageDescription\(\{[^}]*\bsummary: frontmatter\.metaDescription\b/
    )
  })
})
