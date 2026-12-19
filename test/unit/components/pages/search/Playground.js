import React, { Profiler } from 'react'
import themeSpec, { colors } from '../../../../../src/theme'
import { describe, expect, test, vi } from 'vitest'

import Playground, {
  EXAMPLE_PANEL_ID,
  VERTICAL_OPTIONS,
  VERTICAL_OUTPUT_TABS,
  VERTICAL_PANEL_ID,
  exampleOptions,
  exampleTabId,
  outputPanelId,
  outputTabId,
  verticalTabId
} from '../../../../../src/components/pages/search/Playground'
import { mountInFakeDom } from '../../../../utils/fake-dom'
import { renderMarkup } from '../../../../utils/render-markup'
import { renderStyles } from '../../../../utils/render-styles'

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
    VERTICAL_OPTIONS.forEach(({ value, icon }) => {
      expect(html).toMatch(
        new RegExp(
          `id="${verticalTabId(
            value
          )}"[^>]*aria-controls="${VERTICAL_PANEL_ID}"`
        )
      )
      expect(icon, value).toBeTruthy()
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
    vi.unstubAllGlobals()
  })

  test('switching surface starts on its first example in the same render', async () => {
    const labels = []
    let record = () => {}
    const dom = await mountInFakeDom(
      <Profiler id='playground' onRender={() => record()}>
        <Playground />
      </Profiler>,
      { window: { matchMedia: () => ({ matches: false }) } }
    )
    const byId = id => dom.all(node => node.attributes.id === id)[0]
    const panelLabel = () =>
      byId(EXAMPLE_PANEL_ID).attributes['aria-labelledby']
    const [first, second] = VERTICAL_OPTIONS

    await dom.click(byId(exampleTabId(2)))
    await dom.click(byId(outputTabId('preview')))
    await dom.click(byId(verticalTabId(first.value)))
    expect(panelLabel()).toBe(exampleTabId(2))
    expect(byId(outputPanelId('preview'))).toBeTruthy()

    record = () => labels.push(panelLabel())
    await dom.click(byId(verticalTabId(second.value)))
    expect(new Set(labels)).toEqual(new Set([exampleTabId(0)]))
    expect(byId(outputPanelId('json'))).toBeTruthy()
    expect(byId(outputPanelId('preview'))).toBeFalsy()
    await dom.unmount()
    vi.unstubAllGlobals()
  })

  test('only the selected example takes the card accent, on icon and title', () => {
    const examples = [
      { label: 'one', description: 'first' },
      { label: 'two', description: 'second' }
    ]
    const titleColor = ({ label }) =>
      label.props.children[0].props.css({ theme: themeSpec }).color
    const [active, idle] = exampleOptions(examples, 0)

    expect(active.icon.props.$active).toBe(true)
    expect(idle.icon.props.$active).toBe(false)
    expect(titleColor(active)).toBe(colors.secondary)
    expect(titleColor(idle)).toBe(colors.black70)
    expect(renderStyles(active.icon).css).toContain(colors.secondary)
    expect(renderStyles(idle.icon).css).not.toContain(colors.secondary)
  })
})
