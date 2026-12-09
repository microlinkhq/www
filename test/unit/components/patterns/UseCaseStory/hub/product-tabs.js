import React from 'react'
import { describe, expect, test } from 'vitest'

import { renderMarkup } from '../../../../../utils/render-markup'
import {
  ProductTabs,
  panelId,
  tabId
} from '../../../../../../src/components/patterns/UseCaseStory/hub/product-tabs'

const GROUPS = [
  { id: 'customers', label: 'Customer stories' },
  { id: 'screenshot', label: 'Screenshot API' },
  { id: 'pdf', label: 'PDF API' }
]

const tabs = html =>
  [...html.matchAll(/<button[^>]*role="tab"[^>]*>[^<]*/g)].map(([tag]) => tag)

describe('ProductTabs', () => {
  test('renders a labelled tablist with one tab per group', () => {
    const html = renderMarkup(
      <ProductTabs
        groups={GROUPS}
        active='screenshot'
        onSelect={() => {}}
        label='Use cases by product'
      />
    )
    expect(html).toMatch(/role="tablist"[^>]*aria-label="Use cases by product"/)
    expect(tabs(html)).toHaveLength(GROUPS.length)
  })

  test('selects only the active tab and wires each tab to its panel', () => {
    const html = renderMarkup(
      <ProductTabs
        groups={GROUPS}
        active='screenshot'
        onSelect={() => {}}
        label='Use cases'
      />
    )
    const rendered = tabs(html)
    GROUPS.forEach(({ id, label }, index) => {
      const tab = rendered[index]
      const isActive = id === 'screenshot'
      expect(tab).toContain(`id="${tabId(id)}"`)
      expect(tab).toContain(`aria-controls="${panelId(id)}"`)
      expect(tab).toContain(`aria-selected="${isActive}"`)
      expect(tab).toContain(`tabindex="${isActive ? 0 : -1}"`)
      expect(tab).toContain('type="button"')
      expect(tab.endsWith(label)).toBe(true)
    })
  })
})
