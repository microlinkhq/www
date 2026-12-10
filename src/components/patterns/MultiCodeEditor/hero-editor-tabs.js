import React from 'react'

import { SegmentedTabs } from 'components/elements/SegmentedControl/SegmentedControl'

const tabFocused = () => document.activeElement?.getAttribute('role') === 'tab'

export const keepTabFocus = (onSelect, tabIdOf) => index => {
  const restoreFocus = tabFocused()
  onSelect(index)
  if (!restoreFocus) return
  window.requestAnimationFrame(() =>
    document.getElementById(tabIdOf(index))?.focus()
  )
}

export const HeroEditorTabs = ({
  examples,
  selectedIndex,
  onSelect,
  ariaLabel = 'Examples',
  idPrefix = 'hero-editor-tab',
  controlsId = 'hero-editor'
}) => {
  const tabIdOf = index => `${idPrefix}-${index}`
  return (
    <SegmentedTabs
      look='window'
      label={ariaLabel}
      options={examples.map(({ label, icon }, index) => ({
        value: index,
        label,
        icon
      }))}
      value={selectedIndex}
      onChange={keepTabFocus(onSelect, tabIdOf)}
      tabId={tabIdOf}
      panelId={() => controlsId}
    />
  )
}
