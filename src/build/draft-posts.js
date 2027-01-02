'use strict'

const { readdirSync, readFileSync } = require('node:fs')
const path = require('node:path')

const { parseFrontmatter } = require('../../scripts/frontmatter')

const BLOG_DIR = path.join(__dirname, '../content/blog')

const isDraft = filename => {
  const source = readFileSync(path.join(BLOG_DIR, filename), 'utf8')
  return parseFrontmatter(source).data.draft === 'true'
}

const draftPosts = () =>
  readdirSync(BLOG_DIR).filter(
    filename => filename.endsWith('.md') && isDraft(filename)
  )

module.exports = { draftPosts }
