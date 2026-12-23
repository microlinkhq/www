import React from 'react'
import styled, { css } from 'styled-components'
import { radii, theme } from 'theme'
import Flex from 'components/elements/Flex'
import Text from 'components/elements/Text'

import { CopyButton } from './CopyButton'

const Bar = styled(Flex)`
  background: white;
  ${({ $wrap }) =>
    !$wrap &&
    css`
      min-width: 0;
      overflow: hidden;
      border-radius: 0 0 ${radii[5]} ${radii[5]};
    `}
`

const URL_TEXT = {
  fontSize: ['13px', '13px', '14px', '14px'],
  fontFamily: 'mono',
  letterSpacing: 0,
  flex: 1,
  minWidth: '0',
  color: 'black70'
}

const WRAPPED_TEXT = { ...URL_TEXT, wordBreak: 'break-all' }

const TRUNCATED_TEXT = {
  ...URL_TEXT,
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap'
}

export const ApiUrlBar = ({
  url,
  wrap = false,
  barStyle,
  className,
  children = url
}) => (
  <Bar
    $wrap={wrap}
    className={className}
    css={theme({
      alignItems: 'center',
      justifyContent: 'space-between',
      px: [2, 3, 3, 3],
      py: '10px',
      gap: 2,
      ...barStyle
    })}
  >
    <Text as='span' css={theme(wrap ? WRAPPED_TEXT : TRUNCATED_TEXT)}>
      {children}
    </Text>
    <CopyButton text={url} />
  </Bar>
)
