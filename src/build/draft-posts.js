'use strict'

const { readdirSync, readFileSync } = require('node:fs')
const path = require('node:path')
const { parse } = require('yaml')

const BLOG_DIR = path.join(__dirname, '../content/blog')
const MARKDOWN = /\.mdx?$/
const FRONTMATTER = /^\uFEFF?---[^\S\n]*\n([\s\S]*?)\r?\n---/

const isDraft = file => {
  const [, frontmatter = ''] =
    readFileSync(file, 'utf8').match(FRONTMATTER) ?? []
  return String(parse(frontmatter)?.draft).toLowerCase() === 'true'
}

const draftPosts = (blogDir = BLOG_DIR) =>
  readdirSync(blogDir, { recursive: true })
    .filter(filename => MARKDOWN.test(filename))
    .map(filename => path.join(blogDir, filename))
    .filter(isDraft)

module.exports = { draftPosts }
