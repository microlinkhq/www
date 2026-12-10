import React from 'react'
import { expect, test } from 'vitest'

import {
  PLATFORM_OPTIONS,
  PREVIEW_PANEL_ID,
  PlatformTabs,
  platformTabId
} from '../../../../../../src/components/pages/sharing-debugger/hero/platform-tabs'
import { PREVIEWS } from '../../../../../../src/components/pages/sharing-debugger/preview'
import { renderMarkup } from '../../../../../utils/render-markup'

test('every preview platform is an icon tab named for screen readers', () => {
  expect(
    PLATFORM_OPTIONS.map(({ value, label }) => [value, label.props.children])
  ).toEqual(Object.entries(PREVIEWS).map(([key, { name }]) => [key, name]))
  PLATFORM_OPTIONS.forEach(({ icon }) =>
    expect(React.isValidElement(icon)).toBe(true)
  )
})

test('the platform tabs all control the one preview panel', () => {
  const html = renderMarkup(
    <PlatformTabs selectedPlatform='slack' setSelectedPlatform={() => {}} />
  )
  expect(html).toMatch(/role="tablist"[^>]*aria-label="Preview platforms"/)
  const tabs = [
    ...html.matchAll(
      /<button[^>]*id="([^"]+)"[^>]*role="tab"[^>]*aria-selected="(\w+)"[^>]*aria-controls="([^"]+)"[^>]*>(.*?)<\/button>/g
    )
  ].map(([, id, selected, panel, content]) => ({
    id,
    selected,
    panel,
    label: content.replace(/<[^>]+>/g, '')
  }))
  expect(tabs).toEqual(
    Object.entries(PREVIEWS).map(([key, { name }]) => ({
      id: platformTabId(key),
      selected: String(key === 'slack'),
      panel: PREVIEW_PANEL_ID,
      label: name
    }))
  )
})
