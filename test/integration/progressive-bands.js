import fs from 'fs'
import path from 'path'
import { describe, expect, test } from 'vitest'

const SRC = path.resolve(__dirname, '../../src')
const BAND = /radial-gradient\(\s*circle at center right,[^`]*/g
const INTERPOLATED_NAME = /\$\{(\w+)\}/g
const THEME_COLOR = /colors\.([a-z]+)\d*/g

const resolveNames = (band, scope) =>
  band.replace(
    INTERPOLATED_NAME,
    (interpolation, name) =>
      scope.match(new RegExp(`\\b${name} = (colors\\.\\w+)`))?.[1] ??
      interpolation
  )

const bandHues = (source, scope = source) =>
  [...source.matchAll(BAND)].map(([band]) => [
    ...new Set(
      [...resolveNames(band, scope).matchAll(THEME_COLOR)].map(([, hue]) => hue)
    )
  ])

const read = file => (fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '')

const sourceBands = () =>
  fs
    .readdirSync(SRC, { recursive: true, withFileTypes: true })
    .filter(entry => entry.isFile())
    .flatMap(entry => {
      const file = path.join(entry.parentPath, entry.name)
      const source = read(file)
      const scope = source + read(path.join(entry.parentPath, 'shared.js'))
      return bandHues(source, scope).map(hues => ({
        file: path.relative(SRC, file),
        hues
      }))
    })

describe('product page bands', () => {
  test('reads every way a band names a theme color', () => {
    const source = `const EDGE = colors.grape7
      \`radial-gradient(circle at center right, rgb(0, 0, 0) 0%, \${colors.violet9} 48%, \${colors.red} 65%, \${EDGE} 100%)\``

    expect(bandHues(source)).toEqual([['violet', 'red', 'grape']])
  })

  test('step through a single hue', () => {
    const bands = sourceBands()

    expect(bands).not.toEqual([])
    expect(bands.filter(({ hues }) => hues.length > 1)).toEqual([])
  })
})
