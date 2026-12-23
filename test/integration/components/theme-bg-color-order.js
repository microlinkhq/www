import path from 'node:path'
import { parseSync } from 'vite'
import { describe, expect, test } from 'vitest'

import themeSpec, { theme } from '../../../src/theme'
import { SRC, walk } from '../../utils/jsx-source'
import { read } from '../../utils/read-source'

const KNOWN_LOST_COLORS = 15

const objectsPassedToTheme = node => {
  if (!node || typeof node !== 'object') return []
  if (Array.isArray(node)) return node.flatMap(objectsPassedToTheme)
  const nested = Object.values(node).flatMap(objectsPassedToTheme)
  const [argument] = node.arguments ?? []
  return node.type === 'CallExpression' &&
    node.callee.name === 'theme' &&
    argument?.type === 'ObjectExpression'
    ? [argument, ...nested]
    : nested
}

const losesItsColor = ({ properties }) => {
  const names = properties.map(({ key }) => key?.name ?? key?.value)
  const color = names.indexOf('color')
  return color !== -1 && color < names.lastIndexOf('bg')
}

const colorsLostIn = source =>
  objectsPassedToTheme(parseSync('source.js', source, { lang: 'jsx' }).program)
    .filter(losesItsColor)
    .map(({ start }) => source.slice(0, start).split('\n').length)

const colorsLostUnder = dir =>
  walk(path.join(SRC, dir))
    .filter(file => !file.includes('.stories.'))
    .map(file => path.relative(process.cwd(), file))
    .filter(file => read(file).includes('theme({'))
    .flatMap(file => colorsLostIn(read(file)).map(line => `${file}:${line}`))

describe('theme bg auto-contrast', () => {
  test('bg injects a black/white contrast color', () => {
    expect(theme({ bg: 'white' })({ theme: themeSpec }).color).toBe('#000')
    expect(theme({ bg: 'black' })({ theme: themeSpec }).color).toBe('#FFF')
  })

  test('color declared after bg wins over the injected contrast color', () => {
    const out = theme({ bg: 'white', color: 'gray6' })({ theme: themeSpec })
    expect(out.color).toBe(themeSpec.colors.gray6)
  })

  test('the scan sees past nested values, and leaves hover styles alone', () => {
    expect(
      colorsLostIn("theme({ color: 'link', _hover: { px: 1 }, bg: 'white' })")
    ).toEqual([1])
    expect(
      colorsLostIn("theme({ _hover: { color: 'link' }, bg: 'white' })")
    ).toEqual([])
  })

  test('no home component declares color before bg', () => {
    expect(colorsLostUnder('components/pages/home')).toEqual([])
  })

  test('no more components lose their color than the ones we know', () => {
    const lost = colorsLostUnder('.')
    expect(lost.length, lost.join('\n')).toBeLessThanOrEqual(KNOWN_LOST_COLORS)
  })
})
