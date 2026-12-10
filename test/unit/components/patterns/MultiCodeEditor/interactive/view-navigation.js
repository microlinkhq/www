import React from 'react'
import { expect, test } from 'vitest'

import ViewNavigation, {
  VIEWS,
  viewOptions,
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

test.each([
  [false, 'lucide-chevron-down'],
  [true, 'lucide-chevron-up']
])(
  'the active view points its chevron at the next toggle (expanded: %s)',
  (isExpanded, chevron) => {
    const html = renderMarkup(
      <ViewNavigation
        activeView='headers'
        onViewClick={() => {}}
        isExpanded={isExpanded}
      />
    )
    expect(html).toContain(chevron)
    expect(
      viewOptions('headers', isExpanded).map(({ label }) => typeof label)
    ).toEqual(['string', 'string', 'object'])
  }
)
