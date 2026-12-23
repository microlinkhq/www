import React from 'react'
import { describe, expect, test } from 'vitest'

import ExamplesSwitcher, {
  EXAMPLE_PANEL_ID,
  exampleOption,
  exampleTabId
} from '../../../../../src/components/patterns/ExamplesSwitcher/ExamplesSwitcher'
import { renderMarkup } from '../../../../utils/render-markup'

const PANELS = [
  { id: 'meta', title: 'Metadata', description: 'Read the card', snippet: 'a' },
  { id: 'shot', title: 'Screenshot', description: 'Take a shot', snippet: 'b' },
  { id: 'pdf', title: 'PDF', description: 'Print the page', snippet: 'c' }
]

const tabsOf = html =>
  [...html.matchAll(/<button\b[^>]*role="tab"[^>]*>/g)].map(([tag]) => tag)

describe('ExamplesSwitcher', () => {
  test('lists the examples as a vertical tablist', () => {
    const html = renderMarkup(<ExamplesSwitcher panels={PANELS} />)
    expect(html).toMatch(
      /role="tablist"[^>]*aria-label="Examples"|aria-label="Examples"[^>]*role="tablist"/
    )
    expect(html).toContain('aria-orientation="vertical"')
    const tabs = tabsOf(html)
    expect(tabs).toHaveLength(PANELS.length)
    tabs.forEach((tag, index) => {
      expect(tag).toContain(`id="${exampleTabId(index)}"`)
      expect(tag).toContain(`aria-controls="${EXAMPLE_PANEL_ID}"`)
      expect(tag).toContain(`aria-selected="${index === 0}"`)
      expect(tag).toContain(`tabindex="${index === 0 ? 0 : -1}"`)
    })
  })

  test('every tab controls the one panel that exists', () => {
    const html = renderMarkup(<ExamplesSwitcher panels={PANELS} />)
    expect(
      html.match(new RegExp(`id="${EXAMPLE_PANEL_ID}"`, 'g'))
    ).toHaveLength(1)
  })

  test('each card names its example and keeps its description', () => {
    const html = renderMarkup(<ExamplesSwitcher panels={PANELS} />)
    PANELS.forEach(({ title, description }) => {
      expect(html).toContain(title)
      expect(html).toContain(description)
    })
  })

  test('card text stays phrasing content inside the button', () => {
    const html = renderMarkup(<ExamplesSwitcher panels={PANELS} />)
    const cards = [
      ...html.matchAll(/<button\b[^>]*role="tab"[^>]*>(.*?)<\/button>/g)
    ]
    expect(cards).toHaveLength(PANELS.length)
    cards.forEach(([, inner]) => expect(inner).not.toMatch(/<div\b/))
  })

  test('an option is the panel index labelled by its card', () => {
    const option = exampleOption(PANELS[1], 1)
    expect(option.value).toBe(1)
    expect(renderMarkup(option.label)).toContain('Screenshot')
  })

  test('phones pick an example from a select followed by its description', () => {
    const html = renderMarkup(<ExamplesSwitcher panels={PANELS} />)
    const [select] = html.match(/<select\b.*?<\/select>/)
    expect(select).toContain('aria-label="Choose an example"')
    expect(select.match(/<option\b/g)).toHaveLength(PANELS.length)
    expect(html.slice(html.indexOf('</select>'))).toMatch(
      /aria-live="polite"[^>]*>Read the card</
    )
  })

  test('renders nothing without examples', () => {
    expect(renderMarkup(<ExamplesSwitcher panels={[]} />)).toBe('')
  })
})
