import { colors, theme } from 'theme'
import React from 'react'
import styled from 'styled-components'

import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import Text from 'components/elements/Text'

import { LAYOUT_PIVOT, MOBILE_BP } from 'components/patterns/Tools/layout'

import { MAX_HISTORY_ITEMS } from './use-bulk-history'

const HISTORY_ROW_H = 61
const HISTORY_VISIBLE_ROWS = 4
const HISTORY_MAX_H = HISTORY_ROW_H * HISTORY_VISIBLE_ROWS + 8

const HistoryListContainer = styled(Box)`
  overflow-y: auto;
  overflow-x: hidden;
  -webkit-overflow-scrolling: touch;
  max-height: ${HISTORY_MAX_H}px;
  display: grid;
  grid-template-columns: 1fr;
  ${theme({ pt: 1, pb: 1 })}
  scrollbar-width: thin;
  scrollbar-color: ${colors.black10} transparent;

  @media (min-width: ${MOBILE_BP}px) {
    grid-template-columns: 1fr 1fr;
  }

  @media (min-width: ${LAYOUT_PIVOT}px) {
    grid-template-columns: 1fr 1fr 1fr;
  }

  &::-webkit-scrollbar {
    width: 4px;
  }

  &::-webkit-scrollbar-track {
    background: transparent;
  }

  &::-webkit-scrollbar-thumb {
    background: ${colors.black10};
    border-radius: 2px;
  }
`

export const HistoryPanel = ({
  title,
  listLabel,
  entriesCount,
  zipError,
  scrollRef,
  toolbar,
  children
}) => (
  <Box css={theme({ pt: [3, 3, 4, 4] })}>
    <Flex
      css={theme({
        alignItems: 'baseline',
        justifyContent: 'space-between',
        pb: 2
      })}
    >
      <Text
        css={theme({
          fontSize: 0,
          fontWeight: 'bold',
          color: 'black50',
          fontFamily: 'sans'
        })}
      >
        {title}
      </Text>
      <Text
        css={theme({
          fontSize: '11px',
          color: 'black30',
          fontFamily: 'sans',
          fontVariantNumeric: 'tabular-nums'
        })}
      >
        {entriesCount}/{MAX_HISTORY_ITEMS}
      </Text>
    </Flex>
    {toolbar}
    {zipError && (
      <Text role='alert' css={theme({ color: 'red9', fontSize: 0, pb: 2 })}>
        {zipError}
      </Text>
    )}
    <Box
      css={theme({
        border: 1,
        borderColor: 'black10',
        borderRadius: 3,
        overflow: 'hidden',
        bg: 'white'
      })}
    >
      <HistoryListContainer ref={scrollRef} role='list' aria-label={listLabel}>
        {children}
      </HistoryListContainer>
    </Box>
  </Box>
)
