import React, { createElement } from 'react'
import styled from 'styled-components'
import { theme } from 'theme'
import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import { SegmentedTabs } from 'components/elements/SegmentedControl/SegmentedControl'
import { PREVIEWS } from 'components/pages/sharing-debugger/preview'
import { visuallyHiddenCss } from 'helpers/visually-hidden'

const PLATFORM_ICON_SIZE = '18px'

const PlatformName = styled.span(props => ({
  '&&': visuallyHiddenCss(props)
}))

const PlatformIcon = ({ icon, name }) => (
  <Box
    as='span'
    title={name}
    aria-hidden='true'
    css={theme({ display: 'flex', alignItems: 'center' })}
  >
    {createElement(icon, { size: PLATFORM_ICON_SIZE })}
  </Box>
)

export const PLATFORM_OPTIONS = Object.entries(PREVIEWS).map(
  ([key, { icon, name }]) => ({
    value: key,
    icon: <PlatformIcon icon={icon} name={name} />,
    label: <PlatformName>{name}</PlatformName>
  })
)

export const platformTabId = key => `sharing-debugger-tab-${key}`

export const PREVIEW_PANEL_ID = 'preview'

const previewPanelId = () => PREVIEW_PANEL_ID

export const PlatformTabs = ({ selectedPlatform, setSelectedPlatform }) => (
  <Flex id='providers' css={theme({ justifyContent: 'center', mb: 3 })}>
    <SegmentedTabs
      label='Preview platforms'
      options={PLATFORM_OPTIONS}
      value={selectedPlatform}
      onChange={setSelectedPlatform}
      tabId={platformTabId}
      panelId={previewPanelId}
    />
  </Flex>
)
