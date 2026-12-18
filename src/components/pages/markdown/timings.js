import React from 'react'
import { progressiveBand } from 'helpers/progressive-band'
import { LiveTimings } from 'components/patterns/Timings/LiveTimings'

const TIMINGS_ACCENT = progressiveBand('orange')

export const Timings = props => (
  <LiveTimings
    accent={TIMINGS_ACCENT}
    outcome='Get clean Markdown back'
    {...props}
  />
)
