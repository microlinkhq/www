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

const createPageMarkdownFiles = async ({ graphql, reporter }) => {
  const removedCount = removeStaleMarkdownFiles()
  reporter.info(`Removed ${removedCount} markdown files before writing pages`)
  writeFileSync(path.join(process.cwd(), 'public', '404.md'), notFoundMarkdown)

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
  const writtenPathnames = markdownPathnames(
    result.data.allSitePage.nodes
  ).filter(pathname => {
    const markdown = builtPageMarkdown(pathname)

    if (!markdown) {
      reporter.panicOnBuild(`No content to convert to markdown for ${pathname}`)
      return false
    }

    const outputPath = path.join(
      process.cwd(),
      'public',
      toMarkdownPath(pathname)
    )
    const title =
      docsTitles.get(pathname) ||
      pageLabel({ pathname, ...builtPageMetadata(pathname) })
    mkdirSync(path.dirname(outputPath), { recursive: true })
    writeFileSync(outputPath, prependTitle(title, markdown))
    return true
  })
  const duration = Date.now() - startTime
  reporter.info(
    `Generated ${writtenPathnames.length} page markdown files in ${duration}ms`
  )

  const pages = writtenPathnames.map(pathname => ({
    pathname,
    ...builtPageMetadata(pathname)
  }))
  writeFileSync(
    path.join(process.cwd(), 'public', 'llms.txt'),
    buildLlmsTxt(pages)
  )
  reporter.info(`Generated llms.txt with ${pages.length} pages`)
}

module.exports = { createPageMarkdownFiles }
