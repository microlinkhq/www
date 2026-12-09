import React from 'react'
import { colors } from 'theme'
import { LiveTimings } from 'components/patterns/Timings/LiveTimings'

const TIMINGS_ACCENT = `radial-gradient(
  circle at center right,
  ${colors.orange9} 0%,
  ${colors.orange9} 48%,
  ${colors.orange8} 48%,
  ${colors.orange8} 52%,
  ${colors.orange7} 52%,
  ${colors.orange7} 65%,
  ${colors.orange6} 65%,
  ${colors.orange6} 79%,
  ${colors.orange5} 79%,
  ${colors.orange5} 100%
)`

export const Timings = props => (
  <LiveTimings
    accent={TIMINGS_ACCENT}
    outcome='Get clean Markdown back'
    {...props}
  />
)
