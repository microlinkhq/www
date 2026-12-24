import { createRequire } from 'node:module'
import { pathToFileURL } from 'node:url'

export const FRONTMATTER = /^---\n[\s\S]*?\n---\n/

const require = createRequire(import.meta.url)

export const loadGatsbyMdxCompiler = () => {
  const requireFromPlugin = createRequire(require.resolve('gatsby-plugin-mdx'))
  return import(pathToFileURL(requireFromPlugin.resolve('@mdx-js/mdx')).href)
}
