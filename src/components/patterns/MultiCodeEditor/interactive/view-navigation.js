import { ChevronUp, ChevronDown } from 'lucide-react'
import LucideIcon from 'components/icons/Lucide'
import Flex from 'components/elements/Flex'
import { TERMINAL_WIDTH } from 'components/elements/Terminal/Terminal'
import { SegmentedTabs } from 'components/elements/SegmentedControl/SegmentedControl'
import { theme } from 'theme'
import React from 'react'

export const VIEWS = [
  { value: 'code', label: 'Code' },
  { value: 'body', label: 'Body' },
  { value: 'headers', label: 'Headers' }
]

const viewTabId = (viewsId, view) => `${viewsId}-view-button-${view}`

const viewPanelId = (viewsId, view) => `${viewsId}-tabpanel-${view}`

export const viewPanelProps = (viewsId, view) =>
  viewsId
    ? {
        role: 'tabpanel',
        id: viewPanelId(viewsId, view),
        'aria-labelledby': viewTabId(viewsId, view)
      }
    : { role: 'group' }

const ExpandHint = ({ isExpanded }) => (
  <LucideIcon
    icon={isExpanded ? ChevronUp : ChevronDown}
    color='black'
    size={[0, 0, 0, 0]}
    aria-hidden='true'
  />
)

const viewOptions = (activeView, isExpanded) =>
  VIEWS.map(view =>
    view.value === activeView
      ? {
          ...view,
          label: (
            <>
              {view.label}
              <ExpandHint isExpanded={isExpanded} />
            </>
          )
        }
      : view
  )

const ViewNavigation = React.memo(
  ({ viewsId, activeView, onViewClick, isExpanded }) => (
    <Flex
      css={theme({
        width: TERMINAL_WIDTH,
        maxWidth: '100%',
        pt: 2,
        justifyContent: 'flex-end'
      })}
    >
      <SegmentedTabs
        label='Response view options'
        options={viewOptions(activeView, isExpanded)}
        value={activeView}
        onChange={onViewClick}
        tabId={view => viewTabId(viewsId, view)}
        panelId={view => viewPanelId(viewsId, view)}
      />
    </Flex>
  )
)

ViewNavigation.displayName = 'ViewNavigation'

export default ViewNavigation
