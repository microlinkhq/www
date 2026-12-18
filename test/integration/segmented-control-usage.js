import fs from 'node:fs'
import { describe, expect, test } from 'vitest'
import { SRC, relative, walk } from '../utils/jsx-source'

const OWNER = 'src/components/elements/SegmentedControl/'
const SWITCHER_ROLE =
  /\brole['"]?\s*[:=,]\s*\{?[^}\n]*?['"`](tablist|radiogroup)['"`]/

const ONE_OF_MANY_PRESSED =
  /\baria-pressed['"]?\s*[:=,]\s*\{?[\s(]*[^}\n,]*?[!=]==/

const drawsOwnSwitcher = source =>
  SWITCHER_ROLE.test(source) || ONE_OF_MANY_PRESSED.test(source)

const filesDrawingOwnSwitcher = () =>
  walk(SRC)
    .map(relative)
    .filter(file => !file.startsWith(OWNER))
    .filter(file => drawsOwnSwitcher(fs.readFileSync(file, 'utf8')))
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
    ["role='toolbar'", false],
    ['aria-pressed={value === id}', true],
    ['aria-pressed={config.border === v}', true],
    ['aria-pressed={value !== id}', true],
    ['aria-pressed={(\n  value === id\n)}', true],
    ["{ 'aria-pressed': active, disabled: a === b }", false],
    ['aria-pressed={\n  value === id\n}', true],
    ["'aria-pressed': value === id", true],
    ["setAttribute('aria-pressed', value === id)", true],
    ['aria-pressed={active}', false],
    ['aria-pressed={!collapsed}', false],
    ['aria-pressed={active} disabled={a === b}', false],
    ["setAttribute('aria-pressed', on)\nif (a === b) return", false],
    ['aria-pressed={selected != null}', false]
  ])('%s counts as an own switcher: %s', (snippet, expected) => {
    expect(drawsOwnSwitcher(`<Flex ${snippet} />`)).toBe(expected)
  })

  test('the shared tab bar and toggle are gone', () => {
    expect(fs.existsSync(`${SRC}/components/patterns/Tabs.js`)).toBe(false)
    expect(fs.existsSync(`${SRC}/components/elements/Toggle`)).toBe(false)
  })
})
