import { toDate } from './to-date.js'

export const contentLastModified = (node, lastModifiedDate) => {
  const modified = toDate(node.frontmatter?.modified)?.toISOString()
  if (modified) return modified
  return lastModifiedDate(node.internal.contentFilePath)
}
