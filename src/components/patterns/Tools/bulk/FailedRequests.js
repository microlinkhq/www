import { theme } from 'theme'
import React from 'react'
import { X } from 'lucide-react'

import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import Text from 'components/elements/Text'

const ROW_HEIGHT = 46
const VISIBLE_ROWS = 5

export const FailedRequest = ({ r, isLast, iconColor, iconMarginTop }) => (
  <Flex
    css={theme({
      gap: 2,
      py: '6px',
      alignItems: 'flex-start',
      borderBottom: isLast ? 0 : 1,
      borderColor: 'black05'
    })}
  >
    <X
      size={14}
      color={iconColor}
      style={{ flexShrink: 0, marginTop: iconMarginTop }}
    />
    <Box css={{ minWidth: 0, flex: 1 }}>
      <Text
        css={theme({
          fontSize: 0,
          color: 'black80',
          fontFamily: 'sans',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap'
        })}
      >
        {r.url}
      </Text>
      <Text
        css={theme({
          fontSize: '11px',
          color: 'black40',
          fontFamily: 'sans',
          pt: '2px',
          overflowWrap: 'anywhere'
        })}
      >
        {r.error?.message}
      </Text>
    </Box>
  </Flex>
)

export const FailedRequests = ({ children }) => (
  <Box
    css={theme({
      width: '100%',
      maxWidth: '500px',
      textAlign: 'left',
      border: 1,
      borderColor: 'black10',
      borderRadius: 2,
      p: 3,
      bg: 'white'
    })}
  >
    <Text
      css={theme({
        fontSize: 0,
        fontWeight: 'bold',
        color: 'black60',
        fontFamily: 'sans',
        pb: 2
      })}
    >
      Failed requests
    </Text>
    <Box
      css={theme({
        maxHeight: `${VISIBLE_ROWS * ROW_HEIGHT}px`,
        overflowY: 'auto',
        overscrollBehavior: 'contain'
      })}
    >
      {children}
    </Box>
  </Box>
)
