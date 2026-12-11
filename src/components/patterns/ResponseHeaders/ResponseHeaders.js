import React from 'react'
import styled from 'styled-components'
import { theme } from 'theme'
import Box from 'components/elements/Box'

const HEADER_NAME_WIDTH = '230px'

const Row = styled(Box)`
  ${theme({
    display: 'grid',
    gridTemplateColumns: ['1fr', `${HEADER_NAME_WIDTH} 1fr`],
    columnGap: 3,
    rowGap: 1,
    py: 2,
    borderBottom: 1,
    borderBottomColor: 'gray1',
    fontFamily: 'mono',
    fontSize: 0
  })};
`

const Name = styled('span')`
  ${theme({ color: 'secondary' })};
  overflow-wrap: anywhere;
`

const Value = styled('span')`
  ${theme({ color: 'gray8' })};
  word-break: break-all;
`

export const ResponseHeaders = ({ rows }) =>
  rows.map(({ k, v }) => (
    <Row key={k}>
      <Name>{k}</Name>
      <Value>{v}</Value>
    </Row>
  ))
