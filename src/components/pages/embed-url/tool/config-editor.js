import { colors, theme } from 'theme'
import React, { useState, useCallback } from 'react'
import styled from 'styled-components'
import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import { SegmentedTabs } from 'components/elements/SegmentedControl/SegmentedControl'
import { MOBILE_BP } from 'components/patterns/Tools/layout'
import { ToolSheet } from 'components/patterns/Tools/ToolSurface'

import { ColorsTab } from './colors-tab'
import { FontsTab } from './fonts-tab'
import { FrameTab } from './frame-tab'
import { LayoutTab } from './layout-tab'
import { PREVIEW_HEIGHT } from './result-shell'

const EditorShell = styled(ToolSheet)`
  ${theme({ width: '100%' })}
  min-width: 0;
  flex: 1 1 0;
  border: none;
  box-shadow: none;

  @media (min-width: ${MOBILE_BP}px) {
    min-height: ${PREVIEW_HEIGHT};
  }
`

const EditorTabBar = styled(Flex)`
  ${theme({ px: 3, py: 2, gap: 1 })}
  align-items: center;
  border-bottom: 1px solid ${colors.black05};
  background: #fff;
  flex-shrink: 0;
`

const EditorBody = styled(Box)`
  ${theme({ px: 3, py: 3 })}
  background: #fff;
`

const EDITOR_TABS = [
  { id: 'layout', label: 'Layout', Component: LayoutTab },
  { id: 'frame', label: 'Frame', Component: FrameTab },
  { id: 'fonts', label: 'Fonts', Component: FontsTab },
  { id: 'colors', label: 'Colors', Component: ColorsTab }
]

export const EDITOR_TAB_OPTIONS = EDITOR_TABS.map(({ id, label }) => ({
  value: id,
  label
}))

export const EDITOR_PANEL_ID = 'embed-card-settings-panel'

export const editorTabId = id => `embed-card-settings-tab-${id}`

const editorPanelId = () => EDITOR_PANEL_ID

export const ConfigEditor = ({ config, setConfig, setHoverTarget }) => {
  const [tab, setTab] = useState('layout')

  const set = useCallback(
    (path, value) => {
      setConfig(prev => {
        const next = structuredClone(prev)
        const keys = path.split('.')
        let cur = next
        for (let i = 0; i < keys.length - 1; i++) cur = cur[keys[i]]
        cur[keys[keys.length - 1]] = value
        return next
      })
    },
    [setConfig]
  )

  const ActiveTab = (EDITOR_TABS.find(t => t.id === tab) || EDITOR_TABS[0])
    .Component

  return (
    <EditorShell>
      <EditorTabBar>
        <SegmentedTabs
          label='Card settings'
          options={EDITOR_TAB_OPTIONS}
          value={tab}
          onChange={setTab}
          tabId={editorTabId}
          panelId={editorPanelId}
        />
      </EditorTabBar>
      <EditorBody
        role='tabpanel'
        id={EDITOR_PANEL_ID}
        aria-labelledby={editorTabId(tab)}
      >
        <ActiveTab config={config} set={set} setHoverTarget={setHoverTarget} />
      </EditorBody>
    </EditorShell>
  )
}
