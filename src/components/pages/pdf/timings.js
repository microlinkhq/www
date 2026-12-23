import React from 'react'
import { progressiveBand } from 'helpers/progressive-band'
import { LiveTimings } from 'components/patterns/Timings/LiveTimings'

const TIMINGS_ACCENT = progressiveBand('pink')

export const Timings = props => (
  <LiveTimings
    accent={TIMINGS_ACCENT}
    outcome='Get a PDF back'
    healthcheckKey='pdf'
    {...props}
  />
)
