import fs from 'node:fs'
import { parseSync } from 'vite'
import { describe, expect, test } from 'vitest'
import { SRC, relative, walk } from '../utils/jsx-source'

const OWNER = 'src/components/elements/SegmentedControl/'
const SWITCHER_ROLE =
  /\brole['"]?\s*[:=,]\s*\{?[^}\n]*?['"`](tablist|radiogroup)['"`]/

const PRESSED = 'aria-pressed'
const COMPARISONS = ['===', '!==']

const nodesOf = node =>
  node && typeof node === 'object'
    ? [node, ...Object.values(node).flat().flatMap(nodesOf)]
    : []

const isSetAttribute = node =>
  node.type === 'CallExpression' &&
  (node.callee.property ?? node.callee).name === 'setAttribute'

const pressedValueOf = node => {
  if (node.type === 'JSXAttribute' && node.name.name === PRESSED) {
    return node.value
  }
  if (node.type === 'Property' && node.key.value === PRESSED) return node.value
  if (isSetAttribute(node) && node.arguments[0]?.value === PRESSED) {
    return node.arguments[1]
  }
}

const parse = (file, source) => {
  const lang = /\.tsx?$/.test(file) ? file.split('.').pop() : 'jsx'
  const { errors, program } = parseSync(file, source, { lang })
  if (errors.length) throw new Error(`${file}: ${errors[0].message}`)
  return program
}

const pressesOneOfMany = (source, file = 'fixture.js') =>
  source.includes(PRESSED) &&
  nodesOf(parse(file, source))
    .flatMap(node => nodesOf(pressedValueOf(node)))
    .some(node => COMPARISONS.includes(node.operator))

const drawsOwnSwitcher = (source, file) =>
  SWITCHER_ROLE.test(source) || pressesOneOfMany(source, file)

const filesDrawingOwnSwitcher = () =>
  walk(SRC)
    .map(relative)
    .filter(file => !file.startsWith(OWNER))
    .filter(file => drawsOwnSwitcher(fs.readFileSync(file, 'utf8'), file))
    .sort()

describe('segmented control usage', () => {
  test('no file outside SegmentedControl draws its own tab bar or radio group', () => {
    expect(filesDrawingOwnSwitcher()).toEqual([])
  })

  test.each([
    ["role='tablist'", true],
    ['role="radiogroup"', true],
    ["role: 'tablist'", true],
    ["role={'radiogroup'}", true],
    ['role={`tablist`}', true],
    ["'role': 'radiogroup'", true],
    ["role={isList ? 'tablist' : undefined}", true],
    ["setAttribute('role', 'tablist')", true],
    ["role='tab'", false],
    ["role='radio'", false],
    ["role='toolbar'", false]
  ])('%s counts as an own switcher: %s', (snippet, expected) => {
    expect(drawsOwnSwitcher(`<Flex ${snippet} />`)).toBe(expected)
  })

  test.each([
    ['<Flex aria-pressed={value === id} />', true],
    ['<Flex aria-pressed={config.border === v} />', true],
    ['<Flex aria-pressed={value !== id} />', true],
    ['<Flex aria-pressed={(\n  value === id\n)} />', true],
    ['<Flex aria-pressed={\n  value === id\n} />', true],
    ['<Flex aria-pressed={getValue(foo, bar) === id} />', true],
    ['<Flex aria-pressed={value\n  === id} />', true],
    ['<Flex aria-pressed={isSame(at(a, 0), b) === id} />', true],
    ['<Flex aria-pressed={Boolean(a === b)} />', true],
    ["({ 'aria-pressed': value === id })", true],
    ["setAttribute('aria-pressed', value === id)", true],
    ["node.setAttribute('aria-pressed', value === id)", true],
    ['<Flex aria-pressed={active} />', false],
    ['<Flex aria-pressed={!collapsed} />', false],
    ['<Flex aria-pressed />', false],
    ['<Flex aria-pressed={active} disabled={a === b} />', false],
    ["({ 'aria-pressed': active, disabled: a === b })", false],
    ["setAttribute('aria-pressed', on)\nif (a === b) stop()", false],
    ['<Flex aria-pressed={selected != null} />', false],
    ["<Flex data-hint='aria-pressed={a === b}' />", false],
    ['<Flex aria-pressed={on} onClick={() => set(id, a === b)} />', false],
    ["console.log('aria-pressed', value === id)", false],
    [
      "setAttribute('data-on', a === b); setAttribute('aria-pressed', on)",
      false
    ]
  ])('%s presses one of many: %s', (source, expected) => {
    expect(drawsOwnSwitcher(source)).toBe(expected)
  })

  test('a file the guard cannot parse fails instead of passing', () => {
    expect(() => drawsOwnSwitcher('<Flex aria-pressed={')).toThrow('fixture.js')
  })

  test('the shared tab bar and toggle are gone', () => {
    expect(fs.existsSync(`${SRC}/components/patterns/Tabs.js`)).toBe(false)
    expect(fs.existsSync(`${SRC}/components/elements/Toggle`)).toBe(false)
  })
})
