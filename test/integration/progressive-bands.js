import fs from 'fs'
import path from 'path'
import { describe, expect, test } from 'vitest'

const SRC = path.resolve(__dirname, '../../src')
const BAND = /radial-gradient\(\s*circle at center right,[^`]*/g
const INTERPOLATED_NAME = /\$\{(\w+)\}/g
const THEME_COLOR = /colors\.([a-z]+)\d*/g

const huesOf = band => [
  ...new Set(Array.from(band.matchAll(THEME_COLOR), ([, hue]) => hue))
]

const bandHues = (file, read) => {
  const source = read(file)
  const scope = source + read(path.join(path.dirname(file), 'shared.js'))
  const resolve = (_, name) =>
    scope.match(new RegExp(`\\b${name} = (colors\\.\\w+)`))?.[1]

  return Array.from(source.matchAll(BAND), ([band]) =>
    huesOf(band.replace(INTERPOLATED_NAME, resolve))
  )
}

const isMixed = hues => hues.length > 1

const readSource = file =>
  fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : ''

const sourceBands = () =>
  fs
    .readdirSync(SRC, { recursive: true, withFileTypes: true })
    .filter(entry => entry.isFile())
    .flatMap(entry => {
      const file = path.join(entry.parentPath, entry.name)
      return bandHues(file, readSource).map(hues => ({
        file: path.relative(SRC, file),
        hues
      }))
    })

describe('product page bands', () => {
  test('are flagged when any spelling of a theme color adds a hue', () => {
    const files = {
      'page/shared.js': 'export const EDGE = colors.grape7',
      'page/timings.js': `\`radial-gradient(circle at center right, rgb(0, 0, 0) 0%, \${colors.violet9} 48%, \${colors.red} 65%, \${EDGE} 100%)\`
        \`radial-gradient(
          circle at center right, \${colors.violet9} 0%, \${colors.violet8} 100%)\``
    }

    const hues = bandHues('page/timings.js', file => files[file])

    expect(hues).toEqual([['violet', 'red', 'grape'], ['violet']])
    expect(hues.map(isMixed)).toEqual([true, false])
  })

  test('step through a single hue', () => {
    const bands = sourceBands()

    expect(bands).not.toEqual([])
    expect(bands.filter(({ hues }) => isMixed(hues))).toEqual([])
  })
})
