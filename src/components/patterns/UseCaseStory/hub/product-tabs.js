import React from 'react'

import { SegmentedTabs } from 'components/elements/SegmentedControl/SegmentedControl'

export const tabId = id => `use-cases-tab-${id}`

export const panelId = id => `use-cases-panel-${id}`

export const ProductTabs = ({ groups, active, onSelect, label }) => (
  <SegmentedTabs
    options={groups.map(({ id, label }) => ({ value: id, label }))}
    value={active}
    onChange={onSelect}
    label={label}
    tabId={tabId}
    panelId={panelId}
  />
)
