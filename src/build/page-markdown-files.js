'use strict'

const {
  existsSync,
  mkdirSync,
  readdirSync,
  rmSync,
  writeFileSync
} = require('node:fs')
const path = require('node:path')

const {
  SITE_URL,
  contentSelectors,
  isMarkdownPage,
  toMarkdownPath,
  notFoundMarkdown
} = require('../helpers/page-markdown')
const { htmlToMarkdown } = require('../helpers/html-to-markdown')
const { prependTitle } = require('../helpers/markdown-title')
const { buildLlmsTxt, pageLabel } = require('../helpers/llms-txt')
const { withAgentFrontMatter } = require('../helpers/agent-search')
const { serializeSearchIndex } = require('../helpers/site-search')
const { pageMetadata } = require('../helpers/og-card-metadata')
const { readPageHtml } = require('./read-page-html')

const builtPageMetadata = pathname => pageMetadata(readPageHtml(pathname) || '')

const markdownPathnames = nodes =>
  nodes.flatMap(node => {
    const pathname = node.path.replace(/\/+$/, '') || '/'
    return isMarkdownPage(pathname) ? pathname : []
  })

const builtPageMarkdown = pathname =>
  htmlToMarkdown({
    html: readPageHtml(pathname) || '',
    selectors: contentSelectors(pathname),
    url: new URL(pathname, SITE_URL).href
  })

const isHiddenPath = relativePath =>
  relativePath.split(path.sep).some(segment => segment.startsWith('.'))

const removeStaleMarkdownFiles = () => {
  const publicDir = path.join(process.cwd(), 'public')
  const staticDir = path.join(process.cwd(), 'static')
  const staleFiles = readdirSync(publicDir, {
    recursive: true,
    withFileTypes: true
  })
    .filter(entry => entry.isFile() && entry.name.endsWith('.md'))
    .map(entry =>
      path.relative(publicDir, path.join(entry.parentPath, entry.name))
    )
    .filter(
      relativePath =>
        !isHiddenPath(relativePath) &&
        !existsSync(path.join(staticDir, relativePath))
    )
  staleFiles.forEach(relativePath => rmSync(path.join(publicDir, relativePath)))
  return staleFiles.length
}

const writeSearchIndex = pages => {
  const outputDir = path.join(process.cwd(), 'api')
  mkdirSync(outputDir, { recursive: true })
  writeFileSync(
    path.join(outputDir, '_site-search.json'),
    serializeSearchIndex(
      pages.map(page => ({ ...page, title: pageLabel(page) }))
    )
  )
}

const createPageMarkdownFiles = async ({ graphql, reporter }) => {
  const removedCount = removeStaleMarkdownFiles()
  reporter.info(`Removed ${removedCount} markdown files before writing pages`)
  writeFileSync(
    path.join(process.cwd(), 'public', '404.md'),
    withAgentFrontMatter(notFoundMarkdown)
  )

  const query = `
  {
    allSitePage {
      nodes {
        path
      }
    }
    allMdx(filter: { fields: { slug: { regex: "//docs//" } } }) {
      edges {
        node {
          fields {
            slug
          }
          frontmatter {
            title
          }
        }
      }
    }
  }
  `

  const result = await graphql(query)

  if (result.errors) {
    reporter.panicOnBuild(
      'Error while generating page markdown files',
      result.errors
    )
    return
  }

  const docsTitles = new Map(
    result.data.allMdx.edges.map(({ node }) => [
      node.fields.slug.replace(/\/+$/, ''),
      node.frontmatter?.title
    ])
  )

  const startTime = Date.now()
  const pages = markdownPathnames(result.data.allSitePage.nodes).flatMap(
    pathname => {
      const markdown = builtPageMarkdown(pathname)

      if (!markdown) {
        reporter.panicOnBuild(
          `No content to convert to markdown for ${pathname}`
        )
        return []
      }

      const page = { pathname, ...builtPageMetadata(pathname) }
      const outputPath = path.join(
        process.cwd(),
        'public',
        toMarkdownPath(pathname)
      )
      const title = docsTitles.get(pathname) || pageLabel(page)
      mkdirSync(path.dirname(outputPath), { recursive: true })
      const titledMarkdown = prependTitle(title, markdown)
      writeFileSync(outputPath, withAgentFrontMatter(titledMarkdown))
      return { ...page, markdown: titledMarkdown }
    }
  )
  const duration = Date.now() - startTime
  reporter.info(
    `Generated ${pages.length} page markdown files in ${duration}ms`
  )

  writeFileSync(
    path.join(process.cwd(), 'public', 'llms.txt'),
    buildLlmsTxt(pages)
  )
  reporter.info(`Generated llms.txt with ${pages.length} pages`)

  writeSearchIndex(pages)
  reporter.info(`Generated the search index with ${pages.length} pages`)
}

module.exports = { createPageMarkdownFiles }
