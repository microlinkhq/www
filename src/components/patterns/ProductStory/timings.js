import React from 'react'
import { layout, theme } from 'theme'

import Flex from 'components/elements/Flex'
import TimingsBand from 'components/patterns/Timings'
import { Stat } from 'components/patterns/Timings/Stat'
import { useHealthcheck } from 'components/hook/use-healthcheck'
import { trimMs } from 'helpers/trim-ms'

import { Subhead } from './shared'

const Title = ({ title, subtitle }) => (
  <Flex
    css={theme({
      flexDirection: 'column',
      justifyContent: 'center',
      alignItems: 'center'
    })}
  >
    <Subhead css={theme({ color: 'white' })}>
      {title}{' '}
      <span css={theme({ display: 'block', color: 'white60' })}>
        {subtitle}
      </span>
    </Subhead>
  </Flex>
)

const Stats = ({ stats }) => (
  <Flex
    css={theme({
      pt: [3, 3, 4, 4],
      justifyContent: 'center',
      alignItems: 'baseline',
      width: '100%',
      maxWidth: layout.large,
      gap: [3, 4, 5, 5],
      fontVariantNumeric: 'tabular-nums'
    })}
  >
    {stats.map(stat => (
      <Stat key={stat.label} {...stat} />
    ))}
  </Flex>
)

const fromHealthcheck = pretty => ({
  value: trimMs(pretty),
  unit: pretty.endsWith('ms') ? 'ms' : 'secs'
})

export const ProductTimings = ({ accent, title, subtitle, stats }) => {
  const healthcheck = useHealthcheck()

  const resolvedStats = stats.map(({ healthcheckKey, ...stat }) =>
    healthcheckKey
      ? { ...stat, ...fromHealthcheck(healthcheck[healthcheckKey].p95_pretty) }
      : stat
  )

  return (
    <TimingsBand
      accent={accent}
      title={<Title title={title} subtitle={subtitle} />}
      stats={<Stats stats={resolvedStats} />}
    />
  )
}
