import React from 'react'

import Box from 'components/elements/Box'
import CodeCopy from 'components/elements/Codecopy'
import Flex from 'components/elements/Flex'
import Text from 'components/elements/Text'
import { theme } from 'theme'

export const CopyField = ({ label, value, onCopy }) => (
  <Flex
    role='group'
    aria-label={label}
    onClickCapture={onCopy}
    css={theme({
      alignItems: 'center',
      gap: 2,
      pl: 3,
      pr: 2,
      py: 2,
      bg: 'gray1',
      border: 1,
      borderColor: 'black10',
      borderRadius: 3,
      width: '100%',
      minWidth: 0
    })}
  >
    <Text
      as='code'
      css={theme({
        flex: 1,
        minWidth: 0,
        fontFamily: 'mono',
        fontSize: [0, 0, 1, 1],
        color: 'black80',
        textAlign: 'left',
        overflowWrap: 'break-word'
      })}
    >
      {value}
    </Text>
    <Box css={theme({ flex: 'none' })}>
      <CodeCopy text={value} />
    </Box>
  </Flex>
)
