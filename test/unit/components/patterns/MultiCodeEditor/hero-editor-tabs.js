import { expect, test } from 'vitest'

import { HeroEditorTabs } from '../../../../../src/components/patterns/MultiCodeEditor/hero-editor-tabs'

const EXAMPLES = [{ label: 'One' }, { label: 'Two' }, { label: 'Three' }]

test('clicking a tab selects it and scrolls it into the strip', () => {
  const selected = []
  const tabs = HeroEditorTabs({
    examples: EXAMPLES,
    selectedIndex: 0,
    onSelect: index => selected.push(index)
  }).props.children

  const reveals = []
  tabs[2].props.onClick({
    currentTarget: { scrollIntoView: options => reveals.push(options) }
  })

  expect(selected).toEqual([2])
  expect(reveals).toEqual([{ block: 'nearest', inline: 'nearest' }])
})
