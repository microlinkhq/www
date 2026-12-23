import React from 'react'
import { theme } from 'theme'
import Caps from 'components/elements/Caps'
import Flex from 'components/elements/Flex'
import Subhead from 'components/elements/Subhead'
import Caption from 'components/patterns/Caption/Caption'

const STAT_VALUE_FONT_SIZE = ['20px', '26px', '32px', '32px']
const STAT_LABEL_FONT_SIZE = ['12px', 1, 1, 1]

export const Stat = ({ value, unit, label }) => (
  <Flex
    css={theme({
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      flexDirection: 'column'
    })}
  >
    <Subhead
      forwardedAs='div'
      css={theme({
        fontSize: STAT_VALUE_FONT_SIZE,
        color: 'white',
        fontWeight: 'bold'
      })}
    >
      {value}
      {unit && (
        <Caption
          forwardedAs='div'
          css={theme({
            ml: 1,
            color: 'white',
            display: 'inline',
            fontWeight: 'bold'
          })}
        >
          {unit}
        </Caption>
      )}
    </Subhead>
    <Caption forwardedAs='div' css={theme({ color: 'white60', pt: 1 })}>
      <Caps css={theme({ fontWeight: 'bold', fontSize: STAT_LABEL_FONT_SIZE })}>
        {label}
      </Caps>
    </Caption>
  </Flex>
)
