import fs from 'fs'
import path from 'path'
import { describe, expect, test } from 'vitest'

const SRC = path.resolve(__dirname, '../../src')
const BAND = /radial-gradient\(\s*circle at center right,[^`]*?\)/g
const THEME_COLOR = /colors\.([a-z]+)\d+/g

const sourceFiles = dir =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const file = path.join(dir, entry.name)
    if (entry.isDirectory()) return sourceFiles(file)
    return /\.jsx?$/.test(entry.name) ? [file] : []
  })

const bandsOf = file =>
  [...fs.readFileSync(file, 'utf8').matchAll(BAND)].map(([band]) => ({
    file: path.relative(SRC, file),
    hues: [...new Set([...band.matchAll(THEME_COLOR)].map(([, hue]) => hue))]
  }))

describe('product page bands', () => {
  test('step through a single hue', () => {
    const mixed = sourceFiles(SRC)
      .flatMap(bandsOf)
      .filter(({ hues }) => hues.length > 1)
    expect(mixed).toEqual([])
  })
})
