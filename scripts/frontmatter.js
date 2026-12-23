'use strict'

const FRONTMATTER = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/
const SINGLE_LINE_FIELD = /^(\w+):\s*['"]?([^'"]+)['"]?$/

const readFields = frontmatter => {
  const data = {}
  for (const line of frontmatter.split('\n')) {
    const field = line.match(SINGLE_LINE_FIELD)
    if (field) data[field[1]] = field[2].replace(/^['"]|['"]$/g, '')
  }
  return data
}

const parseFrontmatter = fileContent => {
  const match = fileContent.match(FRONTMATTER)
  if (!match) return { data: {}, content: fileContent }

  const [, frontmatter, content] = match
  return { data: readFields(frontmatter), content, frontmatter }
}

module.exports = { parseFrontmatter }
