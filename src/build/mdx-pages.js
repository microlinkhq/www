'use strict'

const { existsSync, readFileSync } = require('node:fs')
const path = require('node:path')

const { getLastModifiedDate, branchName } = require('../helpers/git')
const { contentLastModified } = require('../helpers/content-last-modified')

const githubUrl = (() => {
  let cachedBranch
  return async filepath => {
    if (!cachedBranch) cachedBranch = branchName()
    const base = `https://github.com/microlinkhq/www/blob/${await cachedBranch}`
    const relative = filepath.replace(process.cwd(), '')
    return base + relative
  }
})()

const createMarkdownPages = async ({ graphql, createPage }) => {
  const PAGE_SOURCES = new Set(['content', 'skills-content'])
  const query = `
  {
    allMdx {
      edges {
        node {
          id
          internal {
            contentFilePath
          }
          fields {
            slug
          }
          parent {
            ... on File {
              sourceInstanceName
            }
          }
          description: excerpt(pruneLength: 240)
          frontmatter {
            title
            metaTitle
            subtitle
            description
            metaDescription
            date
            lastEdited
            modified
            isPro
            authors
            website
            githubUrl
            skillUrl
          }
        }
      }
    }
  }
  `
  const result = await graphql(query)

  if (result.errors) {
    console.log(result.errors)
    throw result.errors
  }

  const createMdxPage = async node => {
    const slug = node.fields.slug.replace(/\/+$/, '')
    const contentFilePath = node.internal.contentFilePath
    const lastEdited = await contentLastModified(node, getLastModifiedDate)
    const isSkillPage = node.fields.slug.startsWith('/skills/')
    const skillSlug = isSkillPage
      ? node.fields.slug.split('/').filter(Boolean).pop()
      : null
    const templatePath = isSkillPage
      ? path.resolve('./src/templates/skill.js')
      : path.resolve('./src/templates/index.js')
    const skillSourcePath =
      skillSlug &&
      path.resolve(process.cwd(), 'data', 'skills-repo', skillSlug, 'SKILL.md')
    const rawContent = isSkillPage
      ? existsSync(skillSourcePath)
        ? readFileSync(skillSourcePath, 'utf8')
        : readFileSync(contentFilePath, 'utf8')
      : undefined

    const component = isSkillPage
      ? templatePath
      : `${templatePath}?__contentFilePath=${contentFilePath}`

    return createPage({
      path: slug,
      component,
      context: {
        id: node.id,
        description: node.frontmatter.description || node.description,
        frontmatter: node.frontmatter,
        githubUrl: await githubUrl(contentFilePath),
        lastEdited,
        isBlogPage: node.fields.slug.startsWith('/blog/'),
        isDocPage: node.fields.slug.startsWith('/docs/'),
        isSkillPage,
        skillSlug,
        rawContent,
        slug: node.fields.slug
      }
    })
  }

  const pages = result.data.allMdx.edges.flatMap(({ node }) => {
    const source = node.parent?.sourceInstanceName
    const slug = node.fields?.slug || ''
    return PAGE_SOURCES.has(source) && !slug.startsWith('/fragments/')
      ? createMdxPage(node)
      : []
  })

  return Promise.all(pages)
}

module.exports = { createMarkdownPages }
