import fs from 'node:fs'

const pageFilesOf = route =>
  route.startsWith('/docs/')
    ? [`src/content${route}.md`, `src/content${route}/index.md`]
    : [`src/pages${route}.js`, `src/pages${route}/index.js`]

export const pageExists = href =>
  pageFilesOf(href).some(file => fs.existsSync(file))
