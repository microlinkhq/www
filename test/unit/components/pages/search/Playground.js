import React from 'react'
import { describe, expect, test } from 'vitest'

import Playground, {
  VERTICAL_OPTIONS,
  VERTICAL_OUTPUT_TABS,
  VERTICAL_PANEL_ID,
  outputPanelId,
  outputTabId,
  verticalTabId
} from '../../../../../src/components/pages/search/Playground'
import { renderMarkup } from '../../../../utils/render-markup'

describe('search Playground output tabs', () => {
  const html = renderMarkup(<Playground />)

  test('the output formats are json and preview', () => {
    expect(VERTICAL_OUTPUT_TABS.map(tab => tab.value)).toEqual([
      'json',
      'preview'
    ])
  })

  test('switch the output through a labelled tablist', () => {
    expect(html).toMatch(
      /role="tablist"[^>]*aria-label="Output format"|aria-label="Output format"[^>]*role="tablist"/
    )
  })

  test('each tab controls its own output panel', () => {
    VERTICAL_OUTPUT_TABS.forEach(({ value }) => {
      expect(html).toContain(`id="${outputTabId(value)}"`)
      expect(html).toContain(`aria-controls="${outputPanelId(value)}"`)
    })
  })

  test('the JSON panel shows first, labelled by its tab', () => {
    expect(html).toMatch(
      new RegExp(
        `id="${outputPanelId(
          'json'
        )}"[^>]*role="tabpanel"[^>]*aria-labelledby="${outputTabId(
          'json'
        )}"|id="${outputPanelId('json')}"[^>]*aria-labelledby="${outputTabId(
          'json'
        )}"`
      )
    )
    expect(html).not.toContain(`id="${outputPanelId('preview')}"`)
  })
})

describe('search Playground surfaces and examples', () => {
  const html = renderMarkup(<Playground />)

  test('pick the search surface through a labelled tablist', () => {
    expect(html).toMatch(
      /role="tablist"[^>]*aria-label="Supported search surfaces"|aria-label="Supported search surfaces"[^>]*role="tablist"/
    )
    VERTICAL_OPTIONS.forEach(({ value }) => {
      expect(html).toContain(`id="${verticalTabId(value)}"`)
    })
  })

  test('the first surface is selected and labels the examples panel', () => {
    const [first] = VERTICAL_OPTIONS
    expect(html).toMatch(
      new RegExp(`id="${verticalTabId(first.value)}"[^>]*aria-selected="true"`)
    )
    expect(html).toMatch(
      new RegExp(
        `id="${VERTICAL_PANEL_ID}"[^>]*role="tabpanel"[^>]*aria-labelledby="${verticalTabId(
          first.value
        )}"`
      )
    )
  })

  test('pick an example query through a labelled tablist, not pressed buttons', () => {
    expect(html).toMatch(
      /role="tablist"[^>]*aria-label="Example queries"|aria-label="Example queries"[^>]*role="tablist"/
    )
    expect(html).not.toContain('aria-pressed')
  })
})
