import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, test } from 'vitest'

const ROOT = process.cwd()
const read = file => fs.readFileSync(path.join(ROOT, file), 'utf8')

describe('scraperapi credit table', () => {
  const page = read('src/components/pages/scraperapi/credits.js')
  const source = read(
    'src/components/patterns/ProductStory/alternative-credit-costs.js'
  )

  test('renders its data through the shared credit table', () => {
    expect(page).toMatch(/<AlternativeCreditCosts\s[^>]*\{\.\.\.CREDITS\}/)
  })

  test('keeps the first column left and every row label regular weight', () => {
    expect(source).toContain(
      "index === 0 ? null : theme({ textAlign: 'right' })"
    )
    expect(source).not.toMatch(/fontWeight: highlight/)
    expect(page).not.toMatch(/fontWeight: highlight/)
    expect(source).toContain("<th scope='row'>{config}</th>")
  })
})
