import { theme } from 'theme'
import React from 'react'
import styled from 'styled-components'

import Box from 'components/elements/Box'
import Text from 'components/elements/Text'

export const SummaryIcon = styled(Box)`
  ${theme({
    width: '56px',
    height: '56px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  })}
`

export const SummaryTitle = styled(Text)`
  ${theme({
    fontSize: 3,
    fontWeight: 'bold',
    color: 'black80',
    fontFamily: 'sans'
  })}
`

export const BatchTotals = ({ totals, textColor }) => {
  const visibleTotals = totals.filter(Boolean)
  if (visibleTotals.length === 0) return null

  return (
    <Text css={theme({ fontSize: 0, color: textColor, fontFamily: 'mono' })}>
      {visibleTotals.join(' · ')}
    </Text>
  )
}
