import React from 'react'
import { expect, test } from 'vitest'

import ViewNavigation, {
  VIEWS,
  viewPanelId,
  viewTabId
} from '../../../../../../src/components/patterns/MultiCodeEditor/interactive/view-navigation'
import { renderMarkup } from '../../../../../utils/render-markup'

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
    hasChevron: content.includes('<svg')
  }))

test('the response views are segmented tabs wired to the editor panels', () => {
  const html = renderMarkup(
    <ViewNavigation
      activeView='body'
      onViewClick={() => {}}
      isExpanded={false}
    />
  )
  expect(html).toMatch(/role="tablist"[^>]*aria-label="Response view options"/)
  expect(tabsOf(html)).toEqual(
    VIEWS.map(({ value, label }) => ({
      id: viewTabId(value),
      selected: String(value === 'body'),
      panel: viewPanelId(value),
      tabindex: value === 'body' ? '0' : '-1',
      label,
      hasChevron: value === 'body'
    }))
  )
})

test('the panel ids match the ones the content area renders', () => {
  expect(viewTabId('code')).toBe('view-button-code')
  expect(viewPanelId('headers')).toBe('tabpanel-headers')
})
