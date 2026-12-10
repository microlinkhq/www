import fs from 'node:fs'
import { describe, expect, test } from 'vitest'
import { SRC, relative, walk } from '../utils/jsx-source'

const OWNER = 'src/components/elements/SegmentedControl/'
const SKIP = /\.stories\.|[\\/]story\.jsx$/
const SWITCHER_ROLE =
  /\brole['"]?\s*[:=,]\s*\{?[^}\n]*?['"`](tablist|radiogroup)['"`]/

const NOT_YET_MIGRATED = [
  'src/components/pages/editor/chrome.js',
  'src/components/pages/editor/results-views.js',
  'src/components/pages/embed-url/EmbedTool.js',
  'src/components/pages/embed/InteractiveExample.js',
  'src/components/pages/home/hero/tab-bar.js',
  'src/components/pages/search/Playground.js',
  'src/components/pages/sharing-debugger/hero/platform-tabs.js',
  'src/components/patterns/ExamplesSwitcher/ExamplesSwitcher.js',
  'src/components/patterns/MultiCodeEditor/hero-editor-tabs.js',
  'src/components/patterns/MultiCodeEditor/interactive/view-navigation.js',
  'src/components/patterns/UseCaseSwitcher/index.js',
  'src/pages/link-preview.js'
]

const drawsOwnSwitcher = source => SWITCHER_ROLE.test(source)

const filesDrawingOwnSwitcher = () =>
  walk(SRC)
    .map(relative)
    .filter(file => !file.startsWith(OWNER) && !SKIP.test(file))
    .filter(file => drawsOwnSwitcher(fs.readFileSync(file, 'utf8')))
    .sort()

describe('segmented control usage', () => {
  test('only files not yet migrated draw their own tab bar or radio group', () => {
    expect(filesDrawingOwnSwitcher()).toEqual([...NOT_YET_MIGRATED].sort())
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

  test('the shared tab bar and toggle are gone', () => {
    expect(fs.existsSync(`${SRC}/components/patterns/Tabs.js`)).toBe(false)
    expect(fs.existsSync(`${SRC}/components/elements/Toggle`)).toBe(false)
  })
})
