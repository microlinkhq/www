import React from 'react'
import { expect, test, vi } from 'vitest'

import ViewNavigation, {
  VIEWS
} from '../../../../../../src/components/patterns/MultiCodeEditor/interactive/view-navigation'
import { renderMarkup } from '../../../../../utils/render-markup'
import { renderStyles, styleOf } from '../../../../../utils/render-styles'

vi.mock('components/elements/Flex', async importOriginal => {
  const { compileCssProp } = await import(
    '../../../../../utils/compile-css-prop'
  )
  return compileCssProp(await importOriginal())
})

const tabsOf = html =>
  [
    ...html.matchAll(
      /<button[^>]*id="([^"]+)"[^>]*role="tab"[^>]*aria-selected="(\w+)"[^>]*aria-controls="([^"]+)"[^>]*tabindex="(-?\d)"[^>]*>(.*?)<\/button>/g
    )
  ].map(([, id, selected, panel, tabindex, content]) => ({
    id,
    selected,
    panel,
    tabindex,
    label: content.replace(/<[^>]+>/g, ''),
    chevron: content.match(/lucide-chevron-(up|down)/)?.[1] ?? null
  }))

const navigation = ({ activeView = 'body', isExpanded = false } = {}) => (
  <ViewNavigation
    viewsId='editor'
    activeView={activeView}
    onViewClick={() => {}}
    isExpanded={isExpanded}
  />
)

const renderNavigation = options => renderMarkup(navigation(options))

test('the response views are segmented tabs wired to the editor panels', () => {
  const html = renderNavigation()
  expect(html).toMatch(/role="tablist"[^>]*aria-label="Response view options"/)
  expect(tabsOf(html)).toEqual(
    VIEWS.map(({ value, label }) => ({
      id: `editor-view-button-${value}`,
      selected: String(value === 'body'),
      panel: `editor-tabpanel-${value}`,
      tabindex: value === 'body' ? '0' : '-1',
      label,
      chevron: value === 'body' ? 'down' : null
    }))
  )
})

test('the active view points its chevron at the next toggle', () => {
  const chevrons = isExpanded =>
    tabsOf(renderNavigation({ activeView: 'headers', isExpanded })).map(
      ({ chevron }) => chevron
    )
  expect(chevrons(false)).toEqual([null, null, 'down'])
  expect(chevrons(true)).toEqual([null, null, 'up'])
})

test('the response views stay inside a column narrower than the editor', () => {
  const { html, css } = renderStyles(navigation())
  const [wrapper] = html.match(/<div[^>]*>/)
  expect(styleOf(wrapper, css, 'max-width')).toBe('100%')
})
