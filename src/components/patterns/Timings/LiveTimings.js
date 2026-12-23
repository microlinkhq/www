import React from 'react'
import { layout, theme } from 'theme'
import Box from 'components/elements/Box'
import Caps from 'components/elements/Caps'
import Flex from 'components/elements/Flex'
import Hide from 'components/elements/Hide'
import Subhead from 'components/elements/Subhead'
import Caption from 'components/patterns/Caption/Caption'
import { LiveTiming } from 'components/patterns/LiveTiming/LiveTiming'
import { useHealthcheck } from 'components/hook/use-healthcheck'
import { trimMs } from 'helpers/trim-ms'

import Timings from './Timings'
import { UPTIME_SLA } from 'helpers/pro-plans'

const STAT_VALUE_FONT_SIZE = ['20px', '26px', '32px', '32px']

const Stat = ({ value, unit, label }) => (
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
    </Subhead>
    <Caption forwardedAs='div' css={theme({ color: 'white60', pt: 1 })}>
      <Caps css={theme({ fontWeight: 'bold', fontSize: ['12px', 1, 1, 1] })}>
        {label}
      </Caps>
    </Caption>
  </Flex>
)

export const LiveTimings = ({
  accent,
  outcome,
  timingMs,
  timingUrl,
  timingHistory
}) => {
  const healthcheck = useHealthcheck()

  const blockOne = (
    <Flex
      css={theme({
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center'
      })}
    >
      <Subhead css={theme({ color: 'white' })}>
        Send the URL{' '}
        <span css={theme({ display: 'block', color: 'white60' })}>
          {outcome}
        </span>
      </Subhead>
    </Flex>
  )

  const blockTwo = (
    <Flex
      css={theme({
        pt: [3, 3, 4, 4],
        justifyContent: 'center',
        alignItems: 'baseline',
        width: '100%',
        maxWidth: layout.large,
        gap: [1, 3, 4, 5],
        fontVariantNumeric: 'tabular-nums'
      })}
    >
      <Stat
        value={trimMs(healthcheck.meta.p95_pretty)}
        unit='secs'
        label='P95 cold response'
      />
      <Hide breakpoints={[1, 2, 3]}>
        <Box css={theme({ px: 2 })} />
      </Hide>
      <LiveTiming
        timingMs={timingMs}
        timingUrl={timingUrl}
        timingHistory={timingHistory}
      />
      <Stat value={UPTIME_SLA} unit='%' label='SLA on paid plans' />
    </Flex>
  )

  return <Timings accent={accent} title={blockOne} stats={blockTwo} />
}
