import { readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, test } from 'vitest'

const ROOTS = ['src', 'static']
const STYLE_SOURCES = /\.(js|jsx|scss|css|md|html)$/
const READ_WITHOUT_FALLBACK = /var\(\s*(--[\w-]+)\s*\)/g
const DECLARATION = /(--[\w-]+)['"]?\]?\s*:|setProperty\(\s*['"](--[\w-]+)/g

const sources = ROOTS.flatMap(root =>
  readdirSync(root, { recursive: true })
    .filter(file => STYLE_SOURCES.test(file))
    .map(file => readFileSync(path.join(root, file), 'utf8'))
)

const namesIn = pattern =>
  new Set(
    sources.flatMap(source =>
      Array.from(source.matchAll(pattern), match => match[1] || match[2])
    )
  )

describe('CSS variables', () => {
  test('every variable read without a fallback is declared', () => {
    const declared = namesIn(DECLARATION)
    const undeclared = [...namesIn(READ_WITHOUT_FALLBACK)].filter(
      name => !declared.has(name)
    )
    expect(undeclared).toEqual([])
  })
})
