import { theme } from 'theme'
import React from 'react'
import { CircleCheckBig } from 'lucide-react'

import Text from 'components/elements/Text'

import { BatchTotals, SummaryIcon, SummaryTitle } from './BatchSummary'

export const SuccessSummary = ({
  iconColor,
  iconBackground,
  title,
  isZipping,
  zipError,
  totals
}) => (
  <>
    <SummaryIcon style={{ background: iconBackground }}>
      <CircleCheckBig size={28} color={iconColor} />
    </SummaryIcon>
    <SummaryTitle>{title}</SummaryTitle>
    <Text
      role={zipError ? 'alert' : 'status'}
      css={theme({
        fontSize: 1,
        color: zipError ? 'red9' : 'black50',
        fontFamily: 'sans'
      })}
    >
      {isZipping
        ? 'Creating your ZIP file…'
        : zipError ||
        'Your ZIP file is downloading. Check your downloads folder.'}
    </Text>
    <BatchTotals totals={totals} textColor='black50' />
  </>
)
