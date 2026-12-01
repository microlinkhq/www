import React from 'react'
import { colors } from 'theme'
import { LiveTimings } from 'components/patterns/Timings/LiveTimings'
import { ACCENT } from './shared'

const TIMINGS_ACCENT = `radial-gradient(
  circle at center right,
  ${colors.blue9} 0%,
  ${colors.blue9} 48%,
  ${colors.blue8} 48%,
  ${colors.blue8} 52%,
  ${colors.blue7} 52%,
  ${colors.blue7} 65%,
  ${colors.blue6} 65%,
  ${colors.blue6} 79%,
  ${ACCENT} 79%,
  ${ACCENT} 100%
)`

export const Timings = props => (
  <LiveTimings
    accent={TIMINGS_ACCENT}
    outcome='Get the metadata back'
    {...props}
  />
)
