import React from 'react'
import { expect, test } from 'vitest'

import {
  RESULT_PANEL_ID,
  RESULT_TABS,
  ResultTabs,
  resultTabId
} from '../../../../../../src/components/pages/home/hero/tab-bar'
import { renderMarkup } from '../../../../../utils/render-markup'

test('selecting a tab sets its key', () => {
  RESULT_TABS.forEach(({ key }) => {
    const selected = []
    ResultTabs({
      tab: 'output',
      setTab: next => selected.push(next)
    }).props.onChange(key)
    expect(selected).toEqual([key])
  })
})

test('the tabs read like a browser preview', () => {
  expect(RESULT_TABS.map(({ label }) => label)).toEqual([
    'Rendered',
    'JSON',
    'Headers',
    'Timing',
    'Code',
    'Prompt'
  ])
})

test('the response views are segmented tabs wired to the one result panel', () => {
  const html = renderMarkup(<ResultTabs tab='headers' setTab={() => {}} />)
  expect(html).toMatch(/role="tablist"[^>]*aria-label="Response views"/)
  const tabs = [
    ...html.matchAll(
      /<button[^>]*id="([^"]+)"[^>]*role="tab"[^>]*aria-selected="(true|false)"[^>]*aria-controls="([^"]+)"[^>]*tabindex="(-?\d)"[^>]*>([^<]*)/g
    )
  ].map(([, id, selected, panel, tabindex, label]) => ({
    id,
    selected,
    panel,
    tabindex,
    label
  }))
  expect(tabs).toEqual(
    RESULT_TABS.map(({ key, label }) => ({
      id: resultTabId(key),
      selected: String(key === 'headers'),
      panel: RESULT_PANEL_ID,
      tabindex: key === 'headers' ? '0' : '-1',
      label
    }))
  )
})
