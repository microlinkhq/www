import fs from 'node:fs'
import path from 'node:path'

import { expect, test } from 'vitest'

const PAGES_DIR = path.join(process.cwd(), 'src/pages')

const previewPageProducts = () => {
  const products = []
  const walk = dir => {
    for (const name of fs.readdirSync(dir)) {
      const full = path.join(dir, name)
      if (fs.statSync(full).isDirectory()) {
        walk(full)
        continue
      }
      if (!name.endsWith('.js')) continue
      const source = fs.readFileSync(full, 'utf8')
      if (!source.includes('PreviewBrowser')) continue
      for (const match of source.matchAll(/product='([^']+)'/g)) {
        products.push(match[1])
      }
    }
  }
  walk(PAGES_DIR)
  return products
}

test('preview pages name a product the Prompt tab already covers', () => {
  expect(previewPageProducts().sort()).toEqual(['embed', 'link-preview'])
})
