import { expect, test } from 'vitest'
import { sourceHarness } from '../../../../../utils/eval-source.mjs'

const { source } = sourceHarness(
  'src/components/pages/home/hero/connect-menu-chrome.js'
)

test('touch screens hide the rows marked desktop-only', () => {
  expect(source).toMatch(
    /@media \(pointer: coarse\) \{\s*&\[data-desktop-only='true'\] \{\s*display: none;/
  )
})
