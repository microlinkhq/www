import path from 'node:path'
import { parseSync } from 'vite'
import { describe, expect, test } from 'vitest'

import themeSpec, { theme } from '../../../src/theme'
import { SRC, walk } from '../../utils/jsx-source'
import { read } from '../../utils/read-source'

const KNOWN_LOST_COLORS = {
  'src/components/elements/PdfViewer/PdfViewerToolbar.js': 1,
  'src/components/pages/antibot/providers.js': 1,
  'src/components/pages/editor/index.js': 1,
  'src/components/pages/html-to-image/tool/source-pane.js': 1,
  'src/components/pages/linkedin-post-inspector/result/checks.js': 1,
  'src/components/pages/markdown/capabilities/split-pane.js': 2,
  'src/components/pages/metadata/stack.js': 1,
  'src/components/pages/pricing/shared.js': 1,
  'src/components/patterns/BrowserToolbar/chrome.js': 1,
  'src/components/patterns/CookieConsent/CookieConsent.js': 1,
  'src/components/patterns/FeatureStory/landing/params-section.js': 1,
  'src/components/patterns/Tools/LinkedInPostInspectorPreview.js': 1,
  'src/components/patterns/Tools/ToolCards.js': 1,
  'src/pages/benchmarks/screenshot-api.js': 1
}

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

const overQuota = (lost, quota) => {
  const fileOf = location => location.split(':')[0]
  const lostIn = file => lost.filter(other => fileOf(other) === file).length
  return lost.filter(
    location => lostIn(fileOf(location)) > (quota[fileOf(location)] ?? 0)
  )
}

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

  test('the scan finds nested theme calls, and ignores other calls', () => {
    expect(
      colorsLostIn("theme({ _hover: theme({ color: 'link', bg: 'white' }) })")
    ).toEqual([1])
    expect(colorsLostIn("other({ color: 'link', bg: 'white' })")).toEqual([])
  })

  test('a file is reported once it loses more colors than its quota', () => {
    const lost = ['a.js:1', 'a.js:9', 'b.js:3']
    expect(overQuota(lost, { 'a.js': 1, 'b.js': 1 })).toEqual([
      'a.js:1',
      'a.js:9'
    ])
    expect(overQuota(lost, { 'a.js': 2 })).toEqual(['b.js:3'])
  })

  test('no file loses more colors than the ones we know', () => {
    expect(overQuota(colorsLostUnder('.'), KNOWN_LOST_COLORS)).toEqual([])
  })
})
