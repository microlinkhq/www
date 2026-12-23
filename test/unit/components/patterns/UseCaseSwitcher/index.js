import React from 'react'
import { describe, expect, test } from 'vitest'

import UseCaseSwitcher, {
  useCaseOptions,
  useCasePanelId,
  useCaseTabId
} from '../../../../../src/components/patterns/UseCaseSwitcher'
import { renderMarkup } from '../../../../utils/render-markup'

const Icon = () => <svg data-icon='use-case' />

const PANELS = [
  { id: 'ads', title: 'Block ads', icon: Icon, snippet: 'a' },
  { id: 'cookies', title: 'Hide cookie banners', icon: Icon, snippet: 'b' },
  { id: 'trackers', title: 'Drop trackers', snippet: 'c' }
]

const tabsOf = html => [
  ...html.matchAll(/<button\b[^>]*role="tab"[^>]*>(.*?)<\/button>/g)
]

describe('UseCaseSwitcher', () => {
  const html = renderMarkup(
    <UseCaseSwitcher baseId='adblock' panels={PANELS} tablistLabel='Uses' />
  )

  test('lists the use cases as a labelled vertical tablist', () => {
    expect(html).toContain('role="tablist"')
    expect(html).toContain('aria-label="Uses"')
    expect(html).toContain('aria-orientation="vertical"')
  })

  test('every tab controls the one panel that exists', () => {
    const tabs = tabsOf(html)
    expect(tabs).toHaveLength(PANELS.length)
    tabs.forEach(([tag], index) => {
      expect(tag).toContain(`id="${useCaseTabId('adblock', index)}"`)
      expect(tag).toContain(`aria-controls="${useCasePanelId('adblock')}"`)
      expect(tag).toContain(`aria-selected="${index === 0}"`)
    })
    expect(
      html.match(new RegExp(`id="${useCasePanelId('adblock')}"`, 'g'))
    ).toHaveLength(1)
  })

  test('a panel without an icon still gets its tab', () => {
    const [, , [, inner]] = tabsOf(html)
    expect(inner).toContain('Drop trackers')
    expect(inner).not.toContain('data-icon')
  })

  test('only the selected tab paints its icon as active', () => {
    const [selected, idle] = useCaseOptions(PANELS, 0)
    expect(selected.icon.props.$active).toBe(true)
    expect(idle.icon.props.$active).toBe(false)
  })

  test('tab text stays phrasing content inside the button', () => {
    tabsOf(html).forEach(([, inner]) => expect(inner).not.toMatch(/<div\b/))
  })

  test('phones pick a use case from a labelled select', () => {
    const [select] = html.match(/<select\b.*?<\/select>/)
    expect(select).toContain('aria-label="Choose a use case"')
    expect(select.match(/<option\b/g)).toHaveLength(PANELS.length)
    expect(html).not.toContain('aria-live="polite"')
  })
})
