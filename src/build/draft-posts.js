'use strict'

const { readdirSync, readFileSync } = require('node:fs')
const path = require('node:path')
const matter = require('gray-matter')

const BLOG_DIR = path.join(__dirname, '../content/blog')
const MARKDOWN = /\.mdx?$/

const isDraft = file =>
  String(matter(readFileSync(file, 'utf8')).data.draft) === 'true'

const draftPosts = (blogDir = BLOG_DIR) =>
  readdirSync(blogDir, { recursive: true })
    .filter(filename => MARKDOWN.test(filename))
    .map(filename => path.join(blogDir, filename))
    .filter(isDraft)

module.exports = { draftPosts }
