import fs from 'node:fs'
import path from 'node:path'
import { expect, test } from 'vitest'

import { TOOL_VARIANTS } from '../../src/helpers/tool-variants'

const SRC = path.join(process.cwd(), 'src')

const read = file => fs.readFileSync(path.join(SRC, file), 'utf8')

const hrefs = TOOL_VARIANTS.flat().map(({ href }) => href)

const moduleFile = specifier =>
  [`${specifier}.js`, `${specifier}/index.js`].find(file =>
    fs.existsSync(path.join(SRC, file))
  )

const importsOf = file =>
  Array.from(
    read(file).matchAll(/from '((?:components|\.{1,2})\/[^']+)'/g),
    ([, specifier]) =>
      moduleFile(
        specifier.startsWith('.')
          ? path.join(path.dirname(file), specifier)
          : specifier
      )
  ).filter(Boolean)

const drawsVersionTabs = (file, seen = new Set()) => {
  if (seen.has(file)) return false
  seen.add(file)
  return (
    read(file).includes('<ToolVariants />') ||
    importsOf(file).some(imported => drawsVersionTabs(imported, seen))
  )
}

test.each(hrefs)('%s is a page the footer and tools index link to', href => {
  expect(moduleFile(`pages${href}`)).toBeDefined()
  expect(read('components/patterns/Footer/Footer.js')).toContain(`'${href}'`)
  expect(read('components/patterns/Tools/toolCatalog.js')).toContain(
    `'${href}'`
  )
})

test.each(hrefs)('%s draws the version tabs', href => {
  expect(drawsVersionTabs(moduleFile(`pages${href}`))).toBe(true)
})
