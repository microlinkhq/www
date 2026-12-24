import React from 'react'
import { layout, theme } from 'theme'
import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import Hide from 'components/elements/Hide'
import Subhead from 'components/elements/Subhead'
import { LiveTiming } from 'components/patterns/LiveTiming/LiveTiming'
import { useHealthcheck } from 'components/hook/use-healthcheck'
import { formatTimingStat } from 'helpers/format-timing-stat'

import { Stat } from './Stat'
import Timings from './Timings'
import { UPTIME_SLA } from 'helpers/pro-plans'

export const LiveTimings = ({
  accent,
  outcome,
  healthcheckKey = 'meta',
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
        {...formatTimingStat(healthcheck[healthcheckKey].p95_pretty)}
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
