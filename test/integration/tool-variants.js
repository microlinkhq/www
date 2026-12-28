import fs from 'node:fs'
import path from 'node:path'
import { expect, test } from 'vitest'

const read = file =>
  fs.readFileSync(path.join(process.cwd(), 'src', file), 'utf8')

const hrefs = Array.from(
  read('helpers/tool-variants.js').matchAll(/href: '([^']+)'/g),
  ([, href]) => href
)

const hasPage = href =>
  [`pages${href}.js`, `pages${href}/index.js`].some(file =>
    fs.existsSync(path.join(process.cwd(), 'src', file))
  )

const HEROES = [
  'components/patterns/Tools/marketing/hero.js',
  'components/patterns/ContactExtractor/hero/index.js',
  'components/pages/linkedin-post-inspector/hero/index.js',
  'components/pages/sharing-debugger/hero/index.js'
]

test.each(hrefs)('%s is a page the footer and tools index link to', href => {
  expect(hasPage(href)).toBe(true)
  expect(read('components/patterns/Footer/Footer.js')).toContain(`'${href}'`)
  expect(read('components/patterns/Tools/toolCatalog.js')).toContain(
    `'${href}'`
  )
})

test.each(HEROES)('%s draws the version tabs', file => {
  expect(read(file)).toContain('<ToolVariants />')
})
