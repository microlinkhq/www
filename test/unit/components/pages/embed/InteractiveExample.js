import React from 'react'
import { describe, expect, test } from 'vitest'

import {
  DEMO_OPTIONS,
  EMBED_SOURCES,
  EMBED_SOURCE_PANEL_ID,
  InteractiveExample,
  embedSourceTabId
} from '../../../../../src/components/pages/embed/InteractiveExample'
import { renderMarkup } from '../../../../utils/render-markup'

const buttonsWith = (html, role) =>
  [
    ...html.matchAll(new RegExp(`<button\\b[^>]*role="${role}"[^>]*>`, 'g'))
  ].map(([tag]) => tag)

describe('embed InteractiveExample', () => {
  const html = renderMarkup(<InteractiveExample />)

  test('the source is a tablist driving one panel', () => {
    expect(html).toContain('aria-label="Embed source"')
    const tabs = buttonsWith(html, 'tab')
    expect(tabs).toHaveLength(EMBED_SOURCES.length)
    EMBED_SOURCES.forEach(({ value }, index) => {
      expect(tabs[index]).toContain(`id="${embedSourceTabId(value)}"`)
      expect(tabs[index]).toContain(`aria-controls="${EMBED_SOURCE_PANEL_ID}"`)
    })
    expect(html).toMatch(
      new RegExp(
        `role="tabpanel"[^>]*id="${EMBED_SOURCE_PANEL_ID}"[^>]*aria-labelledby="${embedSourceTabId(
          'iframe'
        )}"`
      )
    )
  })

  test('the example URL is one radio group with the first demo checked', () => {
    expect(html).toMatch(
      /role="radiogroup"[^>]*aria-label="Pick an example URL"/
    )
    const radios = buttonsWith(html, 'radio')
    expect(radios).toHaveLength(DEMO_OPTIONS.length)
    expect(radios.map(tag => tag.includes('aria-checked="true"'))).toEqual(
      DEMO_OPTIONS.map((_, index) => index === 0)
    )
  })

  test('every demo keeps its brand icon', () => {
    expect(
      html.match(/<svg aria-hidden="true" viewBox="0 0 24 24" width="14px"/g)
    ).toHaveLength(DEMO_OPTIONS.length)
  })
})
