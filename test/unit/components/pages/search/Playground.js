import React from 'react'
import { describe, expect, test } from 'vitest'

import Playground, {
  EXAMPLE_PANEL_ID,
  VERTICAL_OPTIONS,
  VERTICAL_OUTPUT_TABS,
  VERTICAL_PANEL_ID,
  exampleTabId,
  outputPanelId,
  outputTabId,
  verticalTabId
} from '../../../../../src/components/pages/search/Playground'
import { mountInFakeDom } from '../../../../utils/fake-dom'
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

  test('the selected example controls and labels the output panel', () => {
    expect(html).toMatch(
      new RegExp(
        `id="${exampleTabId(
          0
        )}"[^>]*aria-selected="true"[^>]*aria-controls="${EXAMPLE_PANEL_ID}"`
      )
    )
    expect(html).toMatch(
      new RegExp(
        `id="${EXAMPLE_PANEL_ID}"[^>]*role="tabpanel"[^>]*aria-labelledby="${exampleTabId(
          0
        )}"`
      )
    )
  })

  test('each panel is relabelled by the surface and the example picked', async () => {
    const dom = await mountInFakeDom(<Playground />, {
      window: { matchMedia: () => ({ matches: false }) }
    })
    const byId = id => dom.all(node => node.attributes.id === id)[0]

    await dom.click(byId(exampleTabId(1)))
    expect(byId(EXAMPLE_PANEL_ID).attributes['aria-labelledby']).toBe(
      exampleTabId(1)
    )

    const [, second] = VERTICAL_OPTIONS
    await dom.click(byId(verticalTabId(second.value)))
    expect(byId(VERTICAL_PANEL_ID).attributes['aria-labelledby']).toBe(
      verticalTabId(second.value)
    )
    await dom.unmount()
  })
})
