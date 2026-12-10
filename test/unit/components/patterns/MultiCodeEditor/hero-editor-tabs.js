import { describe, expect, test } from 'vitest'

import {
  HeroEditorTabs,
  revealTabInStrip
} from '../../../../../src/components/patterns/MultiCodeEditor/hero-editor-tabs'

const EXAMPLES = [{ label: 'One' }, { label: 'Two' }, { label: 'Three' }]

const STRIP_LEFT = 100
const STRIP_RIGHT = 400
const SCROLLED = 50

const fakeTab = (left, right) => {
  const strip = {
    scrollLeft: SCROLLED,
    getBoundingClientRect: () => ({ left: STRIP_LEFT, right: STRIP_RIGHT })
  }
  return {
    strip,
    tab: {
      parentElement: strip,
      getBoundingClientRect: () => ({ left, right })
    }
  }
}

describe('revealTabInStrip', () => {
  test('a tab clipped on the right scrolls the strip forward by the clip', () => {
    const { strip, tab } = fakeTab(350, 420)
    revealTabInStrip(tab)
    expect(strip.scrollLeft).toBe(SCROLLED + 20)
  })

  test('a tab clipped on the left scrolls the strip back by the clip', () => {
    const { strip, tab } = fakeTab(80, 150)
    revealTabInStrip(tab)
    expect(strip.scrollLeft).toBe(SCROLLED - 20)
  })

  test('a tab already inside the strip leaves it where it is', () => {
    const { strip, tab } = fakeTab(STRIP_LEFT, STRIP_RIGHT)
    revealTabInStrip(tab)
    expect(strip.scrollLeft).toBe(SCROLLED)
  })
})

test('clicking a tab selects it and reveals it inside the strip only', () => {
  const selected = []
  const tabs = HeroEditorTabs({
    examples: EXAMPLES,
    selectedIndex: 0,
    onSelect: index => selected.push(index)
  }).props.children

  const { strip, tab } = fakeTab(350, 420)
  tabs[2].props.onClick({ currentTarget: tab })

  expect(selected).toEqual([2])
  expect(strip.scrollLeft).toBe(SCROLLED + 20)
})
