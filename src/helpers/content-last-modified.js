import { toIsoDate } from './to-date.js'

export const contentLastModified = (node, lastModifiedDate) => {
  const modified = toIsoDate(node.frontmatter?.modified)
  if (modified) return modified
  return lastModifiedDate(node.internal.contentFilePath)
}
