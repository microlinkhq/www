import React from 'react'

import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import { SegmentedControl } from 'components/elements/SegmentedControl/SegmentedControl'
import Subhead from 'components/elements/Subhead'
import Text from 'components/elements/Text'
import Caption from 'components/patterns/Caption/Caption'
import { HOME_CONTENT_WIDTH } from 'helpers/content-width'
import {
  DEFAULT_PLAN,
  ENTRY_VOLUME,
  STARTING_PRICE_USD
} from 'helpers/pro-plans'
import { layout, SECTION_VERTICAL_SPACING, space, theme } from 'theme'

import { ApiRow } from './api-row'
import { GROUP_OPTIONS, groupsFor } from './catalog'
import { useCatalogQuery } from './use-catalog-query'

export const CATALOG_ID = 'apis'

const Group = ({ title, description, apis, openApi, onToggle }) => (
  <Box
    css={theme({
      display: 'grid',
      gridTemplateColumns: [
        'minmax(0, 1fr)',
        'minmax(0, 1fr)',
        'minmax(0, 1fr) minmax(0, 2fr)'
      ],
      gap: [3, 3, 5, 5],
      pt: [4, 4, 5, 5]
    })}
  >
    <Box>
      <Caption css={theme({ textAlign: 'left', fontWeight: 'bold' })}>
        {title}
      </Caption>
      <Text css={theme({ pt: 2, fontSize: 1, color: 'black60' })}>
        {description}
      </Text>
    </Box>
    <Box as='ul' css={theme({ minWidth: 0, m: 0, p: 0, listStyle: 'none' })}>
      {apis.map(api => (
        <ApiRow
          key={api.id}
          api={api}
          isOpen={api.id === openApi}
          onToggle={onToggle}
        />
      ))}
    </Box>
  </Box>
)

export const CatalogSection = () => {
  const { groupId, openApi, selectGroup, toggleApi } = useCatalogQuery()

  return (
    <Box
      as='section'
      id={CATALOG_ID}
      css={theme({
        width: '100%',
        px: [3, 3, 4, 4],
        py: SECTION_VERTICAL_SPACING,
        borderTop: 1,
        borderTopColor: 'black05',
        scrollMarginTop: space[5]
      })}
    >
      <Box css={theme({ maxWidth: HOME_CONTENT_WIDTH, mx: 'auto' })}>
        <Subhead>One free key, every API</Subhead>
        <Caption
          forwardedAs='p'
          css={theme({ pt: [3, 3, 4, 4], mx: 'auto', maxWidth: layout.normal })}
        >
          Open an API to see the call and what it returns.
        </Caption>
        <Flex css={theme({ pt: [4, 4, 4, 4], justifyContent: 'center' })}>
          <SegmentedControl
            scrollable
            name='API group'
            options={GROUP_OPTIONS}
            value={groupId}
            onChange={selectGroup}
          />
        </Flex>
        {groupsFor(groupId).map(({ id, ...group }) => (
          <Group key={id} {...group} openApi={openApi} onToggle={toggleApi} />
        ))}
        <Text
          css={theme({
            pt: 4,
            fontSize: 0,
            color: 'black60',
            textAlign: 'center',
            textWrap: 'balance'
          })}
        >
          Crossed out: the price of one request on {DEFAULT_PLAN.name},{' '}
          {STARTING_PRICE_USD} a month for {ENTRY_VOLUME}&nbsp;requests.
        </Text>
      </Box>
    </Box>
  )
}
