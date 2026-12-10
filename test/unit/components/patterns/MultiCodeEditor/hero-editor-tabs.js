import React from 'react'
import { afterEach, expect, test, vi } from 'vitest'

import {
  HeroEditorTabs,
  keepTabFocus
} from '../../../../../src/components/patterns/MultiCodeEditor/hero-editor-tabs'
import { renderMarkup } from '../../../../utils/render-markup'

const EXAMPLES = [
  { label: 'One' },
  { label: 'Two', icon: <svg data-icon='two' /> },
  { label: 'Three' }
]

test('hero editor tabs keep their ids, labels, icons and panel wiring', () => {
  const html = renderMarkup(
    <HeroEditorTabs
      examples={EXAMPLES}
      selectedIndex={1}
      onSelect={() => {}}
      ariaLabel='API examples'
      idPrefix='api-hero-tab'
      controlsId='api-hero-editor'
    />
  )
  expect(html).toMatch(/role="tablist"[^>]*aria-label="API examples"/)
  const tabs = [
    ...html.matchAll(
      /<button[^>]*id="([^"]+)"[^>]*aria-selected="(\w+)"[^>]*aria-controls="([^"]+)"[^>]*tabindex="(-?\d)"[^>]*>(.*?)<\/button>/g
    )
  ].map(([, id, selected, panel, tabindex, content]) => ({
    id,
    selected,
    panel,
    tabindex,
    label: content.replace(/<[^>]+>/g, '')
  }))
  expect(tabs).toEqual(
    EXAMPLES.map(({ label }, index) => ({
      id: `api-hero-tab-${index}`,
      selected: String(index === 1),
      panel: 'api-hero-editor',
      tabindex: index === 1 ? '0' : '-1',
      label
    }))
  )
  expect(html).toContain('data-icon="two"')
})

test('selecting a tab reports its index', () => {
  const selected = []
  const element = HeroEditorTabs({
    examples: EXAMPLES,
    selectedIndex: 0,
    onSelect: index => selected.push(index)
  })
  vi.stubGlobal('document', { activeElement: null })
  element.props.onChange(2)
  expect(selected).toEqual([2])
})

afterEach(() => vi.unstubAllGlobals())

const stubDom = activeRole => {
  const focused = []
  const frames = []
  vi.stubGlobal('document', {
    activeElement: { getAttribute: () => activeRole },
    getElementById: id => ({ focus: () => focused.push(id) })
  })
  vi.stubGlobal('window', {
    requestAnimationFrame: callback => frames.push(callback)
  })
  return { focused, flush: () => frames.forEach(callback => callback()) }
}

test('a tab bar rebuilt by the change gets focus back on the new tab', () => {
  const { focused, flush } = stubDom('tab')
  const selected = []
  keepTabFocus(
    index => selected.push(index),
    index => `tab-${index}`
  )(3)
  expect(selected).toEqual([3])
  expect(focused).toEqual([])
  flush()
  expect(focused).toEqual(['tab-3'])
})

test('a change made while focus is elsewhere leaves focus alone', () => {
  const { focused, flush } = stubDom(null)
  keepTabFocus(
    () => {},
    index => `tab-${index}`
  )(1)
  flush()
  expect(focused).toEqual([])
})
